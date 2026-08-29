import { Router, Response } from "express";
import { getSupabase, toApiError } from "../lib/supabase.js";
import { camelize } from "../lib/caseMap.js";
import { insertRow, insertRowWithUniqueRetry, listRows, notFound, validationError } from "../lib/query.js";
import { authenticateJWT, requireRoles, AuthenticatedRequest } from "../middleware/auth.js";
import { STAFF_ROLES } from "../lib/roles.js";
import { generateLeadNumber } from "../utils/idGenerator.js";
import { audit } from "../lib/audit.js";

const router = Router();

// GET /api/followups
router.get(
  "/",
  authenticateJWT,
  requireRoles(...STAFF_ROLES),
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const { leadId, salespersonId, status, date, page, limit } = req.query;

      let gte: Record<string, string> | undefined;
      let lt: Record<string, string> | undefined;
      if (date) {
        const day = String(date);
        if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) {
          throw validationError("date must be in YYYY-MM-DD format");
        }
        gte = { scheduled_at: `${day}T00:00:00.000Z` };
        lt = { scheduled_at: `${day}T23:59:59.999Z` };
      }

      const result = await listRows("follow_ups", {
        filters: { lead_id: leadId, salesperson_id: salespersonId, status },
        gte,
        lt,
        orderBy: "scheduled_at",
        ascending: true,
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
  },
);

// POST /api/followups
router.post(
  "/",
  authenticateJWT,
  requireRoles(...STAFF_ROLES),
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const { leadId, applicationId, type, scheduledAt, notes } =
        req.body ?? {};

      if (!leadId && !applicationId) {
        throw validationError("Either leadId or applicationId is required");
      }
      if (!scheduledAt) {
        throw validationError("scheduledAt date is required");
      }

      // The CRM pipeline is keyed by application, but follow_ups.lead_id references
      // leads(id). Posting the application id straight through failed the foreign key
      // ("follow_ups_lead_id_fkey"), so scheduling a follow-up from the pipeline was
      // impossible for any application that arrived without a lead — which is every
      // application submitted from the public site.
      let resolvedLeadId: string = leadId;

      if (!resolvedLeadId && applicationId) {
        const supabase = getSupabase();

        const { data: application, error: appError } = await supabase
          .from("applications")
          .select("id, lead_id, applicant_id, salesperson_id, territory_id")
          .eq("id", applicationId)
          .maybeSingle();
        if (appError) throw toApiError(appError);

        if (!application) {
          // The pipeline UI stores a lead id in its `applicationId` field for follow-ups it
          // read back from this API, so the same id can legitimately be either. Accept a
          // lead id here rather than rejecting it outright.
          const { data: asLead, error: leadError } = await supabase
            .from("leads")
            .select("id")
            .eq("id", applicationId)
            .maybeSingle();
          if (leadError) throw toApiError(leadError);
          if (!asLead) throw notFound("Application");

          resolvedLeadId = asLead.id as string;
        } else if (application.lead_id) {
          resolvedLeadId = application.lead_id as string;
        } else {
          // No lead exists for this applicant yet. Scheduling a follow-up means someone is
          // now working them, so promote the applicant into the pipeline and link the
          // application to the new lead rather than rejecting the request.
          const { data: applicant, error: applicantError } = await supabase
            .from("applicants")
            .select(
              "id, full_name, mobile, whatsapp, email, city, state, district, pincode",
            )
            .eq("id", application.applicant_id)
            .maybeSingle();
          if (applicantError) throw toApiError(applicantError);
          if (!applicant) throw notFound("Applicant for this application");

          const lead = await insertRowWithUniqueRetry<any>("leads", () => ({
            lead_number: generateLeadNumber(),
            source: "WEBSITE",
            name: applicant.full_name,
            phone: applicant.mobile,
            whatsapp: applicant.whatsapp ?? null,
            email: applicant.email ?? null,
            city: applicant.city ?? "Unknown",
            state: applicant.state ?? "Unknown",
            district: applicant.district ?? null,
            pincode: applicant.pincode ?? null,
            salesperson_id: application.salesperson_id ?? req.user!.userId,
            territory_id: application.territory_id ?? null,
            status: "CONTACTED",
            notes:
              "Created automatically when a follow-up was scheduled from the pipeline.",
          }));

          resolvedLeadId = lead.id as string;

          // Backfill both sides so the next follow-up reuses this lead.
          const { error: linkError } = await supabase
            .from("applications")
            .update({ lead_id: resolvedLeadId })
            .eq("id", application.id);
          if (linkError) throw toApiError(linkError);

          await supabase
            .from("applicants")
            .update({ lead_id: resolvedLeadId })
            .eq("id", applicant.id);
        }
      }

      const followUp = await insertRow("follow_ups", {
        lead_id: resolvedLeadId,
        salesperson_id: req.user!.userId,
        type: type || "CALL",
        scheduled_at: new Date(String(scheduledAt)).toISOString(),
        notes: notes || "Follow-up scheduled",
        status: "PENDING",
      });

      res.status(201).json({
        success: true,
        data: followUp,
        message: "Follow-up scheduled successfully",
      });
    } catch (err) {
      next(err);
    }
  },
);

// PATCH /api/followups/:id
router.patch(
  "/:id",
  authenticateJWT,
  requireRoles(...STAFF_ROLES),
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const { status, notes } = req.body ?? {};

      const updates: Record<string, unknown> = {};
      if (status) updates.status = status;
      if (notes) updates.notes = notes;
      if (status === "COMPLETED")
        updates.completed_at = new Date().toISOString();

      if (Object.keys(updates).length === 0) {
        throw validationError("Status or notes are required");
      }

      const { data, error } = await getSupabase()
        .from("follow_ups")
        .update(updates)
        .eq("id", req.params.id)
        .select()
        .maybeSingle();

      if (error) throw toApiError(error);
      if (!data) throw notFound("Follow-up");

      res.json({
        success: true,
        data: camelize(data),
        message: "Follow-up updated",
      });
    } catch (err) {
      next(err);
    }
  },
);

/**
 * PATCH /api/followups/:id/status — close a follow-up.
 *
 * follow_ups has had `status` and `completed_at` since the first migration and the list
 * endpoint can filter on them, but nothing could ever write them: every follow-up stayed
 * PENDING forever, so the open-follow-ups count only grew and meant nothing.
 */
router.patch("/:id/status", authenticateJWT, requireRoles(...STAFF_ROLES), async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { status, notes } = req.body ?? {};
    const ALLOWED = ["PENDING", "COMPLETED", "CANCELLED"];

    if (!status || !ALLOWED.includes(String(status))) {
      throw validationError(`status must be one of ${ALLOWED.join(", ")}`);
    }

    const updates: Record<string, unknown> = { status };
    // completed_at tracks the status rather than only ever being set, so reopening a
    // follow-up clears it instead of leaving a stale completion time behind.
    updates.completed_at = status === "COMPLETED" ? new Date().toISOString() : null;
    if (notes) updates.notes = notes;

    const { data, error } = await getSupabase()
      .from("follow_ups")
      .update(updates)
      .eq("id", req.params.id)
      .select("*")
      .maybeSingle();

    if (error) throw toApiError(error);
    if (!data) throw notFound("Follow-up");

    if (status === "COMPLETED") {
      audit(req, {
        action: "FOLLOW_UP_COMPLETED",
        entityType: "follow_up",
        entityId: req.params.id,
        details: { leadId: data.lead_id }
      });
    }

    res.json({ success: true, data: camelize(data), message: `Follow-up marked ${String(status).toLowerCase()}` });
  } catch (err) {
    next(err);
  }
});

export default router;
