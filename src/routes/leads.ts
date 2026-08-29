import { Router, Response } from "express";
import { generateLeadNumber } from "../utils/idGenerator.js";
import { NotificationService } from "../services/notificationService.js";
import { getSupabase, toApiError } from "../lib/supabase.js";
import { camelize, pickSnake } from "../lib/caseMap.js";
import {
  listRows,
  findByIdOrKey,
  insertRowWithUniqueRetry,
  notFound,
  validationError
} from "../lib/query.js";
import { authenticateJWT, AuthenticatedRequest } from "../middleware/auth.js";
import { validateBody, createLeadSchema } from "../middleware/validate.js";

const router = Router();

const SEARCH_COLUMNS = ["lead_number", "name", "phone", "business_name", "city"] as const;

const EDITABLE_FIELDS = [
  "name",
  "phone",
  "whatsapp",
  "email",
  "city",
  "state",
  "district",
  "pincode",
  "businessName",
  "businessType",
  "priority",
  "notes",
  "potentialScore",
  "territoryId"
] as const;

// GET /api/leads
router.get("/", authenticateJWT, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { status, salespersonId, search, city, state, page, limit, sort } = req.query;

    const result = await listRows("leads", {
      filters: { status, salesperson_id: salespersonId },
      ciFilters: { city, state },
      searchColumns: SEARCH_COLUMNS,
      searchTerm: search,
      orderBy: "created_at",
      ascending: sort === "oldest",
      page,
      limit
    });

    res.json({ success: true, data: result.data, meta: result.meta });
  } catch (err) {
    next(err);
  }
});

// GET /api/leads/:id
router.get("/:id", authenticateJWT, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const lead = await findByIdOrKey<any>("leads", req.params.id, "lead_number");
    if (!lead) throw notFound("Lead");

    const supabase = getSupabase();
    const [history, followUps] = await Promise.all([
      supabase
        .from("lead_status_history")
        .select("*")
        .eq("lead_id", lead.id)
        .order("created_at", { ascending: true })
        .limit(100),
      supabase
        .from("follow_ups")
        .select("*")
        .eq("lead_id", lead.id)
        .order("scheduled_at", { ascending: true })
        .limit(100)
    ]);

    if (history.error) throw toApiError(history.error);
    if (followUps.error) throw toApiError(followUps.error);

    res.json({
      success: true,
      data: {
        ...lead,
        history: camelize(history.data ?? []),
        followUps: camelize(followUps.data ?? [])
      }
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/leads
router.post(
  "/",
  authenticateJWT,
  validateBody(createLeadSchema),
  async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { name, phone, city, state } = req.body ?? {};

    if (!name || !phone || !city || !state) {
      throw validationError("Name, phone, city and state are required");
    }

    const body = req.body ?? {};

    const lead = await insertRowWithUniqueRetry<any>("leads", () => ({
      lead_number: generateLeadNumber(),
      source: body.source || "FIELD_VISIT",
      name,
      phone,
      whatsapp: body.whatsapp || phone,
      email: body.email || null,
      city,
      state,
      district: body.district || city,
      pincode: body.pincode || null,
      business_name: body.businessName || null,
      business_type: body.businessType || "ELECTRICAL_STORE",
      // The lead belongs to whoever captured it; it is never taken from the body.
      salesperson_id: req.user!.userId,
      territory_id: body.territoryId || null,
      status: body.status || "NEW",
      priority: body.priority || "MEDIUM",
      notes: body.notes || null,
      potential_score: Number.parseInt(String(body.potentialScore ?? 75), 10) || 75
    }));

    const { error: historyError } = await getSupabase().from("lead_status_history").insert({
      lead_id: lead.id,
      from_status: null,
      to_status: lead.status,
      changed_by: req.user!.userId,
      changed_by_name: req.user!.name,
      notes: "Lead captured via field app"
    });
    if (historyError) throw toApiError(historyError);

    // Welcomes the prospect and gives the capturing executive an in-app record.
    NotificationService.dispatch({
      userId: req.user!.userId,
      recipientPhone: lead.whatsapp || lead.phone,
      recipientName: lead.name,
      title: `Lead ${lead.leadNumber} captured`,
      message: `${lead.name} (${lead.city}) was added to your pipeline.`,
      channels: ["IN_APP", "WHATSAPP"],
      type: "LEAD_ASSIGNED",
      referenceId: lead.id,
      metadata: { leadNumber: lead.leadNumber, city: lead.city }
    });

    res.status(201).json({
      success: true,
      data: lead,
      message: `Lead ${lead.leadNumber} created successfully`
    });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/leads/:id
router.patch("/:id", authenticateJWT, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const updates = pickSnake(req.body ?? {}, EDITABLE_FIELDS);

    if (Object.keys(updates).length === 0) {
      throw validationError("No editable fields supplied");
    }

    const { data, error } = await getSupabase()
      .from("leads")
      .update(updates)
      .eq("id", req.params.id)
      .select()
      .maybeSingle();

    if (error) throw toApiError(error);
    if (!data) throw notFound("Lead");

    res.json({ success: true, data: camelize(data), message: "Lead updated" });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/leads/:id/status
router.patch(
  "/:id/status",
  authenticateJWT,
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const { status, notes } = req.body ?? {};
      if (!status) throw validationError("Status is required");

      const supabase = getSupabase();

      const existing = await findByIdOrKey<any>("leads", req.params.id, "lead_number");
      if (!existing) throw notFound("Lead");

      const { data, error } = await supabase
        .from("leads")
        .update({ status })
        .eq("id", existing.id)
        .select()
        .single();

      if (error) throw toApiError(error);

      const { error: historyError } = await supabase.from("lead_status_history").insert({
        lead_id: existing.id,
        from_status: existing.status,
        to_status: status,
        changed_by: req.user!.userId,
        changed_by_name: req.user!.name,
        notes: notes || null
      });
      if (historyError) throw toApiError(historyError);

      res.json({
        success: true,
        data: camelize(data),
        message: `Lead status changed to ${status}`
      });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
