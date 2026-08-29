import { Router, Response } from "express";
import { generateApplicationNumber } from "../utils/idGenerator.js";
import { calculateFranchisePotentialScore } from "../utils/scoring.js";
import { NotificationService } from "../services/notificationService.js";
import { getSupabase, toApiError } from "../lib/supabase.js";
import { camelize } from "../lib/caseMap.js";
import { listRows, findByIdOrKey, notFound, validationError, retryOnDuplicate } from "../lib/query.js";
import { authenticateJWT, optionalAuth, requireRoles, AuthenticatedRequest } from "../middleware/auth.js";
import { validateBody, createApplicationSchema, updateStatusSchema } from "../middleware/validate.js";
import { applicationLimiter } from "../middleware/rateLimit.js";
import { audit } from "../lib/audit.js";
import {
  PIPELINE_READ_ROLES,
  APPROVER_ROLES,
  ACTIVATION_BLOCKED_STATUSES,
  APPROVER_STATUSES,
  OPEN_PIPELINE_STATUSES,
  isOneOf
} from "../lib/roles.js";

const router = Router();

// The old handler searched nested applicant/business objects held in memory. Those are
// separate tables now, so the search spans the joined columns via an embedded filter.
const SEARCH_COLUMNS = ["application_number", "search_text"] as const;

// GET /api/applications — HQ pipeline. Partners never see other applicants.
router.get("/", authenticateJWT, requireRoles(...PIPELINE_READ_ROLES), async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { status, salespersonId, search, page, limit, queue } = req.query;

    const openQueue = !status && (queue === "open" || queue === "1" || queue === "true");

    const result = await listRows("applications", {
      filters: {
        status: openQueue ? [...OPEN_PIPELINE_STATUSES] : status,
        salesperson_id: salespersonId
      },
      searchColumns: SEARCH_COLUMNS,
      searchTerm: search,
      orderBy: "created_at",
      page,
      limit,
      select: `
        *,
        applicant:applicants(*),
        business:businesses(*),
        store:stores(*),
        salesperson:profiles!salesperson_id(id, name)
      `
    });

    res.json({ success: true, data: result.data, meta: result.meta });
  } catch (err) {
    next(err);
  }
});

// GET /api/applications/:id
router.get("/:id", authenticateJWT, requireRoles(...PIPELINE_READ_ROLES), async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const application = await findByIdOrKey<any>(
      "applications",
      req.params.id,
      "application_number",
      `
        *,
        applicant:applicants(*),
        business:businesses(*),
        store:stores(*),
        photos:store_photos(*),
        documents:documents(*),
        salesperson:profiles!salesperson_id(id, name)
      `
    );

    if (!application) throw notFound("Application");

    res.json({ success: true, data: application });
  } catch (err) {
    next(err);
  }
});

// POST /api/applications
//
// Public: prospective franchisees submit this from the marketing site with no account.
// A signed-in executive capturing on someone's behalf becomes the owner. A public
// submit is assigned to the least-loaded active salesperson so it is never ownerless.
router.post(
  "/",
  optionalAuth,
  applicationLimiter,
  validateBody(createApplicationSchema),
  async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const {
      leadId,
      applicant,
      business,
      store,
      photos,
      investmentCapacity,
      financingRequired,
      loanAssistanceRequired,
      territoryId,
      scoringCriteria
    } = req.body ?? {};

    if (!applicant?.fullName || !applicant?.mobile) {
      throw validationError("Applicant profile with fullName and mobile is required");
    }

    const supabase = getSupabase();

    // These four inserts are related, so a failure part-way through would leave an
    // orphaned applicant behind. Postgres cannot roll back across separate PostgREST
    // calls, so anything already written is cleaned up explicitly on failure.
    const written: Array<{ table: string; id: string }> = [];

    const rollback = async () => {
      for (const row of written.reverse()) {
        await supabase.from(row.table).delete().eq("id", row.id);
      }
    };

    try {
      const { data: applicantRow, error: applicantError } = await supabase
        .from("applicants")
        .insert({
          lead_id: leadId || null,
          full_name: applicant.fullName,
          mobile: applicant.mobile,
          whatsapp: applicant.whatsapp || applicant.mobile,
          email: applicant.email || null,
          address: applicant.address || null,
          city: applicant.city || null,
          district: applicant.district || applicant.city || null,
          state: applicant.state || null,
          pincode: applicant.pincode || null,
          photo_url: applicant.photoUrl || null
        })
        .select()
        .single();

      if (applicantError) throw toApiError(applicantError);
      written.push({ table: "applicants", id: applicantRow.id });

      let businessRow: any = null;
      if (business) {
        const { data, error } = await supabase
          .from("businesses")
          .insert({
            applicant_id: applicantRow.id,
            business_name: business.businessName || `${applicant.fullName} Electricals`,
            business_type: business.businessType || "ELECTRICAL_STORE",
            years_in_business: business.yearsInBusiness || null,
            annual_turnover_range: business.annualTurnoverRange || null,
            monthly_customer_range: business.monthlyCustomerRange || null,
            solar_experience: business.solarExperience || null,
            gst_available: Boolean(business.gstAvailable),
            gst_number: business.gstNumber || null,
            pan_available: Boolean(business.panAvailable),
            pan_number: business.panNumber || null
          })
          .select()
          .single();

        if (error) throw toApiError(error);
        businessRow = data;
        written.push({ table: "businesses", id: data.id });
      }

      let storeRow: any = null;
      if (store) {
        const areaSqFt = Number.parseInt(String(store.areaSqFt ?? "300"), 10);
        const { data, error } = await supabase
          .from("stores")
          .insert({
            applicant_id: applicantRow.id,
            business_id: businessRow?.id || null,
            address: store.address || applicantRow.address || "Not supplied",
            city: store.city || applicantRow.city || "Not supplied",
            district: store.district || applicantRow.district || null,
            state: store.state || applicantRow.state || "Not supplied",
            pincode: store.pincode || applicantRow.pincode || null,
            latitude: store.latitude ? Number.parseFloat(store.latitude) : null,
            longitude: store.longitude ? Number.parseFloat(store.longitude) : null,
            area_sq_ft: Number.isFinite(areaSqFt) ? areaSqFt : 300,
            frontage: store.frontage || null,
            storage_area: store.storageArea || null,
            parking_available: Boolean(store.parkingAvailable),
            floor_count: Number.parseInt(String(store.floorCount ?? "1"), 10) || 1,
            ownership_type: store.ownershipType || "OWNED",
            google_maps_url: store.googleMapsUrl || null
          })
          .select()
          .single();

        if (error) throw toApiError(error);
        storeRow = data;
        written.push({ table: "stores", id: data.id });
      }

      const scoreResult = calculateFranchisePotentialScore({
        yearsInBusiness: business?.yearsInBusiness,
        investmentCapacity: investmentCapacity || "₹10–25 Lakhs",
        readyForFranchiseFee: true,
        monthlyCustomerCount: business?.monthlyCustomerRange,
        storeAreaSqFt: storeRow?.area_sq_ft,
        ownershipType: storeRow?.ownership_type,
        solarExperience: business?.solarExperience,
        ...scoringCriteria
      });

      let salespersonId: string | null = req.user?.userId ?? null;
      if (!salespersonId) {
        const { data: ownerId, error: ownerError } = await supabase.rpc("pick_application_owner");
        if (ownerError) {
          console.error("pick_application_owner failed:", ownerError);
        }
        salespersonId = (ownerId as string | null) ?? null;
      }

      const applicationRow = await retryOnDuplicate(async () => {
        const applicationNumber = generateApplicationNumber();
        const { data, error } = await supabase
          .from("applications")
          .insert({
            application_number: applicationNumber,
            lead_id: leadId || null,
            applicant_id: applicantRow.id,
            business_id: businessRow?.id || null,
            store_id: storeRow?.id || null,
            territory_id: territoryId || null,
            salesperson_id: salespersonId,
            investment_capacity: investmentCapacity || "₹10–25 Lakhs",
            financing_required: Boolean(financingRequired),
            loan_assistance_required: Boolean(loanAssistanceRequired),
            status: "SUBMITTED",
            potential_score: scoreResult.totalScore,
            score_breakdown: scoreResult.breakdown,
            score_category: scoreResult.category,
            submitted_at: new Date().toISOString()
          })
          .select()
          .single();
        if (error) throw toApiError(error);
        return data;
      });
      written.push({ table: "applications", id: applicationRow.id });

      const photoRows = Array.isArray(photos)
        ? photos.filter((p: any) => p?.type && p?.fileUrl)
        : [];
      if (photoRows.length > 0) {
        const { error: photosError } = await supabase.from("store_photos").insert(
          photoRows.map((photo: any) => ({
            application_id: applicationRow.id,
            type: String(photo.type).toUpperCase(),
            file_url: photo.fileUrl,
            thumbnail_url: photo.thumbnailUrl || photo.fileUrl,
            file_name: photo.fileName || `${String(photo.type).toLowerCase()}.jpg`,
            mime_type: photo.mimeType || "image/jpeg",
            latitude: photo.latitude != null ? Number(photo.latitude) : null,
            longitude: photo.longitude != null ? Number(photo.longitude) : null,
            captured_at: photo.capturedAt || new Date().toISOString(),
            uploaded_by: req.user?.userId ?? null
          }))
        );
        if (photosError) throw toApiError(photosError);
      }

      if (leadId) {
        const { error: leadError } = await supabase
          .from("leads")
          .update({
            status: "APPLICATION_SUBMITTED",
            potential_score: scoreResult.totalScore
          })
          .eq("id", leadId);

        // A stale lead id should not fail an otherwise valid application.
        if (leadError) console.error("Could not update lead after application:", leadError);
      }

      NotificationService.dispatch({
        // The owner (capturer, or the salesperson picked for a public submit) gets
        // the in-app row. WhatsApp acknowledgement still goes to the applicant.
        userId: salespersonId,
        recipientPhone: applicantRow.whatsapp || applicantRow.mobile,
        recipientName: applicantRow.full_name,
        title: `Application ${applicationRow.application_number} submitted`,
        message: `${applicantRow.full_name}'s franchise application scored ${scoreResult.totalScore}/100 (${scoreResult.category}).`,
        channels: ["IN_APP", "WHATSAPP"],
        type: "SURVEY_COMPLETED",
        referenceId: applicationRow.id,
        metadata: {
          applicationNumber: applicationRow.application_number,
          city: applicantRow.city ?? "your city"
        }
      });

      NotificationService.dispatchHq({
        title: `Application ${applicationRow.application_number} submitted`,
        message: `${applicantRow.full_name} (${applicantRow.city ?? "unknown city"}) scored ${scoreResult.totalScore}/100 (${scoreResult.category}).`,
        type: "APPLICATION_UPDATE",
        referenceId: applicationRow.id
      });

      res.status(201).json({
        success: true,
        data: {
          ...camelize(applicationRow),
          applicant: camelize(applicantRow),
          business: businessRow ? camelize(businessRow) : null,
          store: storeRow ? camelize(storeRow) : null
        },
        message: `Application ${applicationRow.application_number} submitted successfully!`
      });
    } catch (err) {
      await rollback();
      throw err;
    }
  } catch (err) {
    next(err);
  }
});

// POST /api/applications/:id/score
router.post(
  "/:id/score",
  authenticateJWT,
  requireRoles(...PIPELINE_READ_ROLES),
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const result = calculateFranchisePotentialScore(req.body ?? {});

      const { data, error } = await getSupabase()
        .from("applications")
        .update({
          potential_score: result.totalScore,
          score_breakdown: result.breakdown,
          score_category: result.category
        })
        .eq("id", req.params.id)
        .select()
        .maybeSingle();

      if (error) throw toApiError(error);
      if (!data) throw notFound("Application");

      audit(req, {
        action: "APPLICATION_RESCORED",
        entityType: "applications",
        entityId: req.params.id,
        details: { score: result.totalScore, category: result.category }
      });

      res.json({
        success: true,
        data: {
          score: result.totalScore,
          category: result.category,
          breakdown: result.breakdown
        },
        message: `Potential score calculated: ${result.totalScore}/100 (${result.category})`
      });
    } catch (err) {
      next(err);
    }
  }
);

// PATCH /api/applications/:id/status
/**
 * PATCH /api/applications/:id/assign — give an application an owner.
 *
 * Body `{ salespersonId }` assigns to that person (managers and admins only); an empty body
 * claims it for the caller, which is how a field executive picks up an unassigned lead.
 */
router.patch(
  "/:id/assign",
  authenticateJWT,
  requireRoles(...PIPELINE_READ_ROLES),
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const requested = (req.body ?? {}).salespersonId as string | undefined;
      const isStaff = ["SUPER_ADMIN", "ADMIN", "SALES_MANAGER"].includes(req.user!.role);

      // Only managers may assign work to someone else; anyone else claims it themselves.
      if (requested && requested !== req.user!.userId && !isStaff) {
        throw Object.assign(new Error("Only a manager can assign an application to someone else"), {
          statusCode: 403,
          code: "FORBIDDEN"
        });
      }

      const assignee = requested ?? req.user!.userId;
      const supabase = getSupabase();

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("id, name, status")
        .eq("id", assignee)
        .maybeSingle();
      if (profileError) throw toApiError(profileError);
      if (!profile) throw notFound("User");
      if (profile.status !== "ACTIVE") {
        throw validationError("That account is not active and cannot be assigned work");
      }

      const { data, error } = await supabase
        .from("applications")
        .update({ salesperson_id: assignee })
        .eq("id", req.params.id)
        .select("*, applicant:applicants(full_name, mobile, whatsapp, city)")
        .maybeSingle();
      if (error) throw toApiError(error);
      if (!data) throw notFound("Application");

      audit(req, {
        action: "APPLICATION_ASSIGNED",
        entityType: "application",
        entityId: req.params.id,
        details: { assignedTo: assignee, assignedToName: profile.name }
      });

      NotificationService.dispatch({
        userId: assignee,
        title: `Application ${(data as { application_number?: string }).application_number ?? req.params.id} assigned to you`,
        message: `You own this franchise application.`,
        channels: ["IN_APP"],
        type: "LEAD_ASSIGNED",
        referenceId: req.params.id
      });

      res.json({
        success: true,
        data: camelize(data),
        message: `Assigned to ${profile.name}`
      });
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  "/:id/status",
  authenticateJWT,
  requireRoles(...PIPELINE_READ_ROLES),
  validateBody(updateStatusSchema),
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const { status, notes } = req.body ?? {};
      if (!status) throw validationError("Status is required");

      const nextStatus = String(status).toUpperCase();
      if ((ACTIVATION_BLOCKED_STATUSES as readonly string[]).includes(nextStatus)) {
        throw Object.assign(
          new Error("Franchise activation is only available via POST /api/franchises/activate"),
          { statusCode: 400, code: "USE_ACTIVATE_ENDPOINT" }
        );
      }
      if (
        (APPROVER_STATUSES as readonly string[]).includes(nextStatus) &&
        !isOneOf(req.user!.role, APPROVER_ROLES)
      ) {
        throw Object.assign(
          new Error("Only a reviewer or manager can approve, reject, or move an application into agreement"),
          { statusCode: 403, code: "FORBIDDEN" }
        );
      }

      const now = new Date().toISOString();
      const updates: Record<string, unknown> = { status: nextStatus };
      if (notes) updates.review_notes = notes;
      if (nextStatus === "APPROVED") updates.approved_at = now;
      if (nextStatus === "UNDER_REVIEW") updates.reviewed_at = now;

      const { data, error } = await getSupabase()
        .from("applications")
        .update(updates)
        .eq("id", req.params.id)
        .select("*, applicant:applicants(full_name, mobile, whatsapp, city)")
        .maybeSingle();

      if (error) throw toApiError(error);
      if (!data) throw notFound("Application");

      const applicant = (data as any).applicant;

      if (nextStatus === "APPROVED" && applicant) {
        NotificationService.dispatch({
          userId: req.user!.userId,
          recipientPhone: applicant.whatsapp || applicant.mobile,
          recipientName: applicant.full_name,
          title: `Application ${data.application_number} approved`,
          message: `${applicant.full_name}'s franchise application has been approved.`,
          channels: ["IN_APP", "WHATSAPP"],
          type: "APPLICATION_UPDATE",
          referenceId: data.id,
          metadata: {
            applicationNumber: data.application_number,
            city: applicant.city ?? "your city"
          }
        });
      }

      audit(req, {
        action: "APPLICATION_STATUS_CHANGED",
        entityType: "applications",
        entityId: data.id,
        details: { status: nextStatus, applicationNumber: data.application_number }
      });

      res.json({
        success: true,
        data: camelize(data),
        message: `Application status changed to ${nextStatus}`
      });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
