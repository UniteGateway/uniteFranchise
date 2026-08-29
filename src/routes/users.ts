import { Router, Response } from "express";
import { getSupabase, toApiError } from "../lib/supabase.js";
import { camelize } from "../lib/caseMap.js";
import { listRows, notFound, validationError } from "../lib/query.js";
import { authenticateJWT, requireRoles, AuthenticatedRequest, TokenPayload } from "../middleware/auth.js";
import {
  validateBody,
  createUserSchema,
  updateUserSchema,
  setUserPasswordSchema
} from "../middleware/validate.js";
import { audit } from "../lib/audit.js";
import { isHqAdmin } from "../lib/roles.js";

const router = Router();

function forbidden(res: Response, message: string) {
  return res.status(403).json({
    success: false,
    error: { code: "FORBIDDEN", message }
  });
}

function canProvisionPartners(actor: TokenPayload): boolean {
  return isHqAdmin(actor.role) || Boolean(actor.canProvisionPartners);
}

function canListDirectory(actor: TokenPayload): boolean {
  return isHqAdmin(actor.role) || actor.role === "SALES_MANAGER" || Boolean(actor.canProvisionPartners);
}

async function loadProfile(id: string) {
  const { data, error } = await getSupabase()
    .from("profiles")
    .select()
    .eq("id", id)
    .maybeSingle();
  if (error) throw toApiError(error);
  return data;
}

function guardTarget(actor: TokenPayload, target: { role: string; id: string }, action: string) {
  if (target.role === "SUPER_ADMIN" && actor.role !== "SUPER_ADMIN") {
    return `Only a SUPER_ADMIN can ${action} a SUPER_ADMIN`;
  }
  return null;
}

// GET /api/users
router.get("/", authenticateJWT, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const actor = req.user!;
    if (!canListDirectory(actor)) {
      return forbidden(res, "Access denied");
    }

    const { role, status, search, page, limit } = req.query;

    // Delegated provisioners see partner logins only — not HQ staff.
    const roleFilter =
      !isHqAdmin(actor.role) && actor.role !== "SALES_MANAGER"
        ? "FRANCHISE_PARTNER"
        : role;

    const result = await listRows("profiles", {
      filters: { role: roleFilter, status },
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
});

// GET /api/users/:id
router.get("/:id", authenticateJWT, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const actor = req.user!;
    const isSelf = req.params.id === actor.userId;
    if (!isSelf && !canListDirectory(actor)) {
      return forbidden(res, "Access denied");
    }

    const data = await loadProfile(req.params.id);
    if (!data) throw notFound("User");

    if (
      !isSelf &&
      !isHqAdmin(actor.role) &&
      actor.role !== "SALES_MANAGER" &&
      data.role !== "FRANCHISE_PARTNER"
    ) {
      return forbidden(res, "Access denied");
    }

    res.json({ success: true, data: camelize(data) });
  } catch (err) {
    next(err);
  }
});

// POST /api/users
router.post(
  "/",
  authenticateJWT,
  validateBody(createUserSchema),
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const actor = req.user!;
      if (!canProvisionPartners(actor)) {
        return forbidden(res, "You cannot create logins");
      }

      const { name, email, phone, role, password, canProvisionPartners: grantProvision } = req.body;
      const assignedRole = role ?? (isHqAdmin(actor.role) ? "SALES_EXECUTIVE" : "FRANCHISE_PARTNER");

      if (!isHqAdmin(actor.role) && assignedRole !== "FRANCHISE_PARTNER") {
        return forbidden(res, "You may only create franchise partner logins");
      }

      if (assignedRole === "SUPER_ADMIN" && actor.role !== "SUPER_ADMIN") {
        return forbidden(res, "Only a SUPER_ADMIN can create another SUPER_ADMIN");
      }

      const provisionFlag =
        assignedRole !== "FRANCHISE_PARTNER" && isHqAdmin(actor.role) && grantProvision === true;

      const supabase = getSupabase();
      const normalizedEmail = email;

      const { data: created, error: createError } = await supabase.auth.admin.createUser({
        email: normalizedEmail,
        password,
        email_confirm: true,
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
          role: assignedRole,
          can_provision_partners: provisionFlag,
          status: "ACTIVE"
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
        details: {
          email: normalizedEmail,
          role: assignedRole,
          canProvisionPartners: provisionFlag
        }
      });

      res.status(201).json({
        success: true,
        data: camelize(profile),
        message:
          assignedRole === "FRANCHISE_PARTNER"
            ? `Partner login created for ${normalizedEmail}. Give them this email and the password you set.`
            : `Login created for ${normalizedEmail}.`
      });
    } catch (err) {
      next(err);
    }
  }
);

// POST /api/users/:id/password — HQ (or a delegated provisioner) sets a known password.
router.post(
  "/:id/password",
  authenticateJWT,
  validateBody(setUserPasswordSchema),
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const actor = req.user!;
      if (!canProvisionPartners(actor)) {
        return forbidden(res, "You cannot set passwords");
      }

      const target = await loadProfile(req.params.id);
      if (!target) throw notFound("User");

      const blocked = guardTarget(actor, target, "reset the password of");
      if (blocked) return forbidden(res, blocked);

      if (!isHqAdmin(actor.role) && target.role !== "FRANCHISE_PARTNER") {
        return forbidden(res, "You may only set passwords for franchise partners");
      }

      const { error } = await getSupabase().auth.admin.updateUserById(req.params.id, {
        password: req.body.password
      });
      if (error) throw toApiError(error);

      audit(req, {
        action: "USER_PASSWORD_SET",
        entityType: "profiles",
        entityId: req.params.id,
        details: { email: target.email, role: target.role }
      });

      res.json({
        success: true,
        data: { id: target.id, email: target.email },
        message: `Password updated for ${target.email}. Give it to them out of band — it is not stored here.`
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
      const actor = req.user!;
      const { name, phone, role, status, canProvisionPartners: grantProvision } = req.body;
      const supabase = getSupabase();

      const existing = await loadProfile(req.params.id);
      if (!existing) throw notFound("User");

      const blocked = guardTarget(actor, existing, "edit");
      if (blocked) return forbidden(res, blocked);

      const updates: Record<string, unknown> = {};
      if (name !== undefined) updates.name = name;
      if (phone !== undefined) updates.phone = phone;
      if (status !== undefined) updates.status = status;

      if (role !== undefined) {
        if (role === "SUPER_ADMIN" && actor.role !== "SUPER_ADMIN") {
          return forbidden(res, "Only a SUPER_ADMIN can grant the SUPER_ADMIN role");
        }

        if (req.params.id === actor.userId && role !== actor.role) {
          return res.status(400).json({
            success: false,
            error: {
              code: "CANNOT_CHANGE_OWN_ROLE",
              message: "You cannot change your own role"
            }
          });
        }

        updates.role = role;
      }

      const nextRole = (updates.role as string | undefined) ?? existing.role;
      if (grantProvision !== undefined) {
        if (nextRole === "FRANCHISE_PARTNER" && grantProvision) {
          throw validationError("A franchise partner cannot be granted partner-provision");
        }
        updates.can_provision_partners = grantProvision === true && nextRole !== "FRANCHISE_PARTNER";
      } else if (updates.role === "FRANCHISE_PARTNER") {
        updates.can_provision_partners = false;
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
