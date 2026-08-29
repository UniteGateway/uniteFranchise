import { Router, Response } from "express";
import { generateFranchiseNumber } from "../utils/idGenerator.js";
import { NotificationService } from "../services/notificationService.js";
import { getSupabase, toApiError } from "../lib/supabase.js";
import { camelize } from "../lib/caseMap.js";
import { listRows, findByIdOrKey, notFound, validationError, retryOnDuplicate } from "../lib/query.js";
import { authenticateJWT, requireRoles, AuthenticatedRequest } from "../middleware/auth.js";
import { audit } from "../lib/audit.js";
import { ACTIVATABLE_STATUSES, STAFF_ROLES } from "../lib/roles.js";

const router = Router();

// The standard onboarding checklist created when a franchise is activated.
const ONBOARDING_TASKS = [
  "KYC Verification",
  "Franchise Agreement Signing",
  "Franchise Fee Realization",
  "Store Physical Survey & Verification",
  "Unite Solar Board & Shop Branding",
  "Sales & Stock CRM Account Activation",
  "Product Catalogue & Price List Handover",
  "Technical Rooftop Sizing & SLD Training",
  "MSME Business Operations Training",
  "Bank Loan & Subsidy Desk Setup",
  "Marketing Collateral & Launch Kit",
  "Official Store Grand Launch"
] as const;

// GET /api/franchises — HQ directory. Partners read their own record via /api/partner/*.
router.get("/", authenticateJWT, requireRoles(...STAFF_ROLES), async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { status, territoryId, search, page, limit } = req.query;

    const result = await listRows("franchises", {
      filters: { status, territory_id: territoryId },
      searchColumns: ["franchise_number"],
      searchTerm: search,
      orderBy: "created_at",
      page,
      limit
    });

    res.json({
      success: true,
      count: result.data.length,
      data: result.data,
      meta: result.meta
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/franchises/:id
router.get("/:id", authenticateJWT, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const franchise = await findByIdOrKey<any>(
      "franchises",
      req.params.id,
      "franchise_number",
      "*, onboarding:onboarding_tasks(*)"
    );

    if (!franchise) throw notFound("Franchise");

    if (
      req.user!.role === "FRANCHISE_PARTNER" &&
      franchise.partner_user_id !== req.user!.userId
    ) {
      return res.status(403).json({
        success: false,
        error: { code: "FORBIDDEN", message: "Access denied. You can only view your own franchise." }
      });
    }

    res.json({ success: true, data: franchise });
  } catch (err) {
    next(err);
  }
});

// POST /api/franchises/activate
router.post(
  "/activate",
  authenticateJWT,
  requireRoles("SUPER_ADMIN", "ADMIN"),
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const { applicationId, partnerUserId, territoryId, franchiseFee } = req.body ?? {};
      if (!applicationId) throw validationError("Application ID is required");

      const supabase = getSupabase();

      const { data: application, error: applicationError } = await supabase
        .from("applications")
        .select(
          "id, territory_id, status, applicant:applicants(id, full_name, mobile, whatsapp, email)"
        )
        .eq("id", applicationId)
        .maybeSingle();

      if (applicationError) throw toApiError(applicationError);
      if (!application) throw notFound("Application");

      if (application.status === "ACTIVATED") {
        throw Object.assign(new Error("This application has already been activated"), {
          statusCode: 409,
          code: "ALREADY_ACTIVATED"
        });
      }
      if (!(ACTIVATABLE_STATUSES as readonly string[]).includes(application.status)) {
        throw Object.assign(
          new Error("Approve the application and complete agreement before activating the franchise"),
          { statusCode: 409, code: "NOT_READY_TO_ACTIVATE" }
        );
      }

      const claimedTerritoryId: string | null = territoryId || application.territory_id || null;
      if (claimedTerritoryId) {
        const { data: territory, error: territoryLookup } = await supabase
          .from("territories")
          .select("id, status, assigned_franchise_id")
          .eq("id", claimedTerritoryId)
          .maybeSingle();
        if (territoryLookup) throw toApiError(territoryLookup);
        if (!territory) throw notFound("Territory");
        if (territory.assigned_franchise_id) {
          throw Object.assign(
            new Error("This territory is already allotted to another franchise"),
            { statusCode: 409, code: "TERRITORY_UNAVAILABLE" }
          );
        }
      }

      const launchDate = new Date(Date.now() + 14 * 86_400_000).toISOString();

      /*
       * Give the new partner their own login.
       *
       * Activation used to take an optional `partnerUserId` and store null when it was not
       * supplied, so nothing ever created an account for the franchisee. Two real partners
       * would have shared one seeded demo login — which makes the audit trail meaningless
       * and means you cannot revoke one without locking out the other.
       *
       * The applicant's email was captured at step 1 of the application, so the address is
       * already on file. No password is set here: the partner gets a recovery link and
       * chooses their own, so nobody but them ever knows it.
       */
      const applicant = (application as any).applicant as
        | { id: string; full_name: string; mobile: string; whatsapp: string | null; email: string | null }
        | null;

      let resolvedPartnerUserId: string | null = partnerUserId || null;
      let partnerInvite: { email: string; created: boolean; inviteLink: string | null } | null = null;

      if (!resolvedPartnerUserId && applicant?.email) {
        const email = applicant.email.trim().toLowerCase();

        // Reuse the account if this person already has one — re-activating a franchise must
        // not fail, and must not create a duplicate profile.
        const { data: existing, error: existingError } = await supabase
          .from("profiles")
          .select("id")
          .eq("email", email)
          .maybeSingle();
        if (existingError) throw toApiError(existingError);

        if (existing) {
          resolvedPartnerUserId = existing.id as string;
          partnerInvite = { email, created: false, inviteLink: null };
        } else {
          const { data: createdUser, error: createError } = await supabase.auth.admin.createUser({
            email,
            email_confirm: true,
            app_metadata: { role: "FRANCHISE_PARTNER", name: applicant.full_name },
            user_metadata: { name: applicant.full_name, phone: applicant.mobile }
          });
          if (createError || !createdUser?.user) {
            throw toApiError(createError ?? { message: "Could not create the partner account" });
          }

          resolvedPartnerUserId = createdUser.user.id;

          const { error: profileError } = await supabase.from("profiles").upsert(
            {
              id: resolvedPartnerUserId,
              name: applicant.full_name,
              email,
              phone: applicant.mobile,
              role: "FRANCHISE_PARTNER",
              status: "ACTIVE"
            },
            { onConflict: "id" }
          );
          if (profileError) throw toApiError(profileError);

          // A recovery link lets them set their own password. If link generation fails the
          // account still exists and an admin can send a reset, so this is not fatal.
          let inviteLink: string | null = null;
          try {
            const { data: link } = await supabase.auth.admin.generateLink({
              type: "recovery",
              email
            });
            inviteLink = link?.properties?.action_link ?? null;
          } catch {
            inviteLink = null;
          }

          partnerInvite = { email, created: true, inviteLink };
        }
      }

      const franchise = await retryOnDuplicate(async () => {
        const { data, error } = await supabase
          .from("franchises")
          .insert({
            franchise_number: generateFranchiseNumber(),
            application_id: applicationId,
            partner_user_id: resolvedPartnerUserId,
            territory_id: claimedTerritoryId,
            status: "ACTIVE",
            franchise_fee: franchiseFee ?? 500000,
            store_launch_date: launchDate,
            contact_email: applicant?.email ? applicant.email.trim().toLowerCase() : null
          })
          .select()
          .single();
        if (error) throw toApiError(error);
        return data;
      });

      const { error: tasksError } = await supabase.from("onboarding_tasks").insert(
        ONBOARDING_TASKS.map((taskType, index) => ({
          franchise_id: franchise.id,
          task_type: taskType,
          // The first three are completed by the activation itself.
          status: index < 3 ? "COMPLETED" : "PENDING",
          assigned_to: "Operations Manager",
          notes:
            index < 3 ? "Automated verification complete" : "Pending scheduled execution",
          completed_at: index < 3 ? new Date().toISOString() : null
        }))
      );

      if (tasksError) {
        await supabase.from("franchises").delete().eq("id", franchise.id);
        throw toApiError(tasksError);
      }

      const { error: statusError } = await supabase
        .from("applications")
        .update({ status: "ACTIVATED" })
        .eq("id", applicationId);
      if (statusError) throw toApiError(statusError);

      // Claim the territory for this franchise so it stops showing as available.
      // The check constraint only allows AVAILABLE / RESERVED / ALLOTTED — ASSIGNED
      // was a leftover name and failed activation with 23514.
      if (franchise.territory_id) {
        const { error: territoryError } = await supabase
          .from("territories")
          .update({ status: "ALLOTTED", assigned_franchise_id: franchise.id })
          .eq("id", franchise.territory_id);
        if (territoryError) throw toApiError(territoryError);
      }


      NotificationService.dispatch({
        userId: resolvedPartnerUserId || req.user!.userId,
        recipientPhone: applicant?.whatsapp || applicant?.mobile || null,
        recipientName: applicant?.full_name,
        title: `Franchise ${franchise.franchise_number} activated`,
        message: `Franchise ${franchise.franchise_number} is now active. The 12-step onboarding checklist has been created.`,
        channels: ["IN_APP", "WHATSAPP"],
        type: "FRANCHISE_ACTIVATED",
        referenceId: franchise.id,
        metadata: { franchiseNumber: franchise.franchise_number }
      });

      audit(req, {
        action: "FRANCHISE_ACTIVATED",
        entityType: "franchises",
        entityId: franchise.id,
        details: {
          franchiseNumber: franchise.franchise_number,
          applicationId,
          territoryId: franchise.territory_id,
          franchiseFee: franchise.franchise_fee
        }
      });

      res.status(201).json({
        success: true,
        data: { ...(camelize(franchise) as Record<string, unknown>), partnerInvite },
        message: partnerInvite?.created
          ? `Franchise ${franchise.franchise_number} activated. A partner login was created for ${partnerInvite.email}.`
          : `Franchise ${franchise.franchise_number} activated successfully!`
      });
    } catch (err) {
      next(err);
    }
  }
);

// PATCH /api/franchises/:id/onboarding/:taskId
router.patch(
  "/:id/onboarding/:taskId",
  authenticateJWT,
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      if (req.user!.role === "FRANCHISE_PARTNER") {
        const owned = await findByIdOrKey<any>("franchises", req.params.id, "franchise_number");
        if (!owned || owned.partner_user_id !== req.user!.userId) {
          return res.status(403).json({
            success: false,
            error: { code: "FORBIDDEN", message: "Access denied. You can only update your own onboarding." }
          });
        }
      }

      const { status, notes } = req.body ?? {};

      const updates: Record<string, unknown> = {};
      if (status) updates.status = status;
      if (notes) updates.notes = notes;
      if (status === "COMPLETED") updates.completed_at = new Date().toISOString();

      if (Object.keys(updates).length === 0) {
        throw validationError("Status or notes are required");
      }

      const { data, error } = await getSupabase()
        .from("onboarding_tasks")
        .update(updates)
        .eq("id", req.params.taskId)
        .eq("franchise_id", req.params.id)
        .select()
        .maybeSingle();

      if (error) throw toApiError(error);
      if (!data) throw notFound("Onboarding task");

      audit(req, {
        action: "ONBOARDING_TASK_UPDATED",
        entityType: "onboarding_tasks",
        entityId: data.id,
        details: { franchiseId: req.params.id, status: data.status, task: data.task_type }
      });

      res.json({
        success: true,
        data: camelize(data),
        message: "Onboarding task status updated"
      });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
