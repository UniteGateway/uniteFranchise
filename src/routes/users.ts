import { Router, Response } from "express";
import { getSupabase, toApiError } from "../lib/supabase.js";
import { camelize } from "../lib/caseMap.js";
import { listRows, notFound, validationError } from "../lib/query.js";
import { authenticateJWT, requireRoles, AuthenticatedRequest } from "../middleware/auth.js";
import { validateBody, createUserSchema, updateUserSchema } from "../middleware/validate.js";
import { audit } from "../lib/audit.js";

const router = Router();

const ROLES = [
  "SUPER_ADMIN",
  "ADMIN",
  "SALES_MANAGER",
  "SALES_EXECUTIVE",
  "FRANCHISE_REVIEWER",
  "FINANCE",
  "TECHNICAL_TEAM",
  "CUSTOMER_CARE",
  "STOCK_MANAGER",
  "FRANCHISE_PARTNER"
] as const;

type Role = (typeof ROLES)[number];

function assertRole(value: unknown): Role {
  if (typeof value !== "string" || !ROLES.includes(value as Role)) {
    throw validationError(`Role must be one of: ${ROLES.join(", ")}`);
  }
  return value as Role;
}

// GET /api/users
router.get(
  "/",
  authenticateJWT,
  requireRoles("SUPER_ADMIN", "ADMIN", "SALES_MANAGER"),
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const { role, status, search, page, limit } = req.query;

      const result = await listRows("profiles", {
        filters: { role, status },
        searchColumns: ["name", "email", "phone"],
        searchTerm: search,
        orderBy: "created_at",
        page,
        limit
      });

      res.json({ success: true, data: result.data, meta: result.meta });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/users/:id
router.get("/:id", authenticateJWT, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    // A user may always read their own record; reading anyone else's needs a
    // management role.
    const isSelf = req.params.id === req.user!.userId;
    const isManager = ["SUPER_ADMIN", "ADMIN", "SALES_MANAGER"].includes(req.user!.role);

    if (!isSelf && !isManager) {
      return res.status(403).json({
        success: false,
        error: { code: "FORBIDDEN", message: "Access denied" }
      });
    }

    const { data, error } = await getSupabase()
      .from("profiles")
      .select()
      .eq("id", req.params.id)
      .maybeSingle();

    if (error) throw toApiError(error);
    if (!data) throw notFound("User");

    res.json({ success: true, data: camelize(data) });
  } catch (err) {
    next(err);
  }
});

// POST /api/users
router.post(
  "/",
  authenticateJWT,
  requireRoles("SUPER_ADMIN", "ADMIN"),
  validateBody(createUserSchema),
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      // Shape, email format and the 12-character password floor are already guaranteed
      // by createUserSchema, so this handler only enforces the privilege rules.
      const { name, email, phone, role, password } = req.body;

      const assignedRole = role ?? "SALES_EXECUTIVE";

      // Only a SUPER_ADMIN may mint another SUPER_ADMIN.
      if (assignedRole === "SUPER_ADMIN" && req.user!.role !== "SUPER_ADMIN") {
        return res.status(403).json({
          success: false,
          error: {
            code: "FORBIDDEN",
            message: "Only a SUPER_ADMIN can create another SUPER_ADMIN"
          }
        });
      }

      const supabase = getSupabase();
      // The schema already lowercased and trimmed it.
      const normalizedEmail = email;

      const { data: created, error: createError } = await supabase.auth.admin.createUser({
        email: normalizedEmail,
        password,
        email_confirm: true,
        // app_metadata is the authoritative role source read by the auth middleware.
        app_metadata: { role: assignedRole, name },
        user_metadata: { name, phone: phone ?? null }
      });

      if (createError || !created.user) {
        const exists = /already|registered|exists/i.test(createError?.message ?? "");
        return res.status(exists ? 409 : 400).json({
          success: false,
          error: {
            code: exists ? "USER_EXISTS" : "CREATE_FAILED",
            message: exists
              ? "An account with this email already exists"
              : (createError?.message ?? "Could not create the user")
          }
        });
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .insert({
          id: created.user.id,
          name,
          email: normalizedEmail,
          phone: phone ?? null,
          role: assignedRole
        })
        .select()
        .single();

      if (profileError) {
        await supabase.auth.admin.deleteUser(created.user.id);
        throw toApiError(profileError);
      }

      audit(req, {
        action: "USER_CREATED",
        entityType: "profiles",
        entityId: created.user.id,
        details: { email: normalizedEmail, role: assignedRole }
      });

      res.status(201).json({
        success: true,
        data: camelize(profile),
        message: "User created successfully"
      });
    } catch (err) {
      next(err);
    }
  }
);

// PATCH /api/users/:id
router.patch(
  "/:id",
  authenticateJWT,
  requireRoles("SUPER_ADMIN", "ADMIN"),
  validateBody(updateUserSchema),
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const { name, phone, role, status } = req.body;
      const supabase = getSupabase();

      const updates: Record<string, unknown> = {};
      if (name !== undefined) updates.name = name;
      if (phone !== undefined) updates.phone = phone;
      if (status !== undefined) updates.status = status;

      if (role !== undefined) {
        const assignedRole = role;

        if (assignedRole === "SUPER_ADMIN" && req.user!.role !== "SUPER_ADMIN") {
          return res.status(403).json({
            success: false,
            error: {
              code: "FORBIDDEN",
              message: "Only a SUPER_ADMIN can grant the SUPER_ADMIN role"
            }
          });
        }

        // Prevent an admin from removing their own access and locking themselves out.
        if (req.params.id === req.user!.userId && assignedRole !== req.user!.role) {
          return res.status(400).json({
            success: false,
            error: {
              code: "CANNOT_CHANGE_OWN_ROLE",
              message: "You cannot change your own role"
            }
          });
        }

        updates.role = assignedRole;
      }

      if (Object.keys(updates).length === 0) {
        throw validationError("No editable fields supplied");
      }

      const { data, error } = await supabase
        .from("profiles")
        .update(updates)
        .eq("id", req.params.id)
        .select()
        .maybeSingle();

      if (error) throw toApiError(error);
      if (!data) throw notFound("User");

      // profiles is what the auth middleware reads, so a role change takes effect on
      // the caller's very next request. app_metadata is kept in step anyway so the two
      // never disagree for anything reading the JWT directly.
      if (updates.role !== undefined || updates.name !== undefined) {
        const { error: metaError } = await supabase.auth.admin.updateUserById(req.params.id, {
          app_metadata: { role: data.role, name: data.name }
        });
        if (metaError) throw toApiError(metaError);
      }

      // A role change is the highest-consequence edit here, so it gets its own action
      // rather than being buried inside a generic update entry.
      if (updates.role !== undefined) {
        audit(req, {
          action: "USER_ROLE_CHANGED",
          entityType: "profiles",
          entityId: req.params.id,
          details: { newRole: updates.role, email: data.email }
        });
      }

      audit(req, {
        action: "USER_UPDATED",
        entityType: "profiles",
        entityId: req.params.id,
        details: { fields: Object.keys(updates) }
      });

      res.json({
        success: true,
        data: camelize(data),
        message: "User profile updated"
      });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
