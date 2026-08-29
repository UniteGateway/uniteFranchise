import { Router, Response } from "express";
import { getSupabase, toApiError } from "../lib/supabase.js";
import { camelize } from "../lib/caseMap.js";
import { listRows, insertRow, insertRowWithUniqueRetry, validationError, rpcJson } from "../lib/query.js";
import { authenticateJWT, AuthenticatedRequest } from "../middleware/auth.js";
import { validateBody, createLeadSchema } from "../middleware/validate.js";
import { generateLeadNumber } from "../utils/idGenerator.js";
import { audit } from "../lib/audit.js";

const router = Router();

/**
 * Partner app API — the franchisee-facing surface.
 *
 * This replaces `/api/v1/partner/*`, which returned fixtures from src/data/phase4Data.ts
 * and whose POST handler echoed a new lead back without storing it.
 *
 * No new tables were needed: a franchise partner's world is already modelled by leads,
 * customers, quotations, sales_orders and services. What was missing was
 * scoping — every query here is constrained to the caller's own franchise, so one partner
 * can never read another's pipeline.
 */

/**
 * Resolves the franchise the caller owns.
 *
 * SUPER_ADMIN/ADMIN may inspect any franchise by passing ?franchiseId=, which is how HQ
 * supports a partner over the phone. Everyone else is pinned to their own record.
 */
async function resolveFranchise(
  req: AuthenticatedRequest
): Promise<{ id: string; row: Record<string, unknown> } | null> {
  const supabase = getSupabase();
  const requested = typeof req.query.franchiseId === "string" ? req.query.franchiseId : null;
  const isStaff = ["SUPER_ADMIN", "ADMIN", "SALES_MANAGER"].includes(req.user!.role);

  let query = supabase.from("franchises").select("*").limit(1);

  if (requested && isStaff) {
    query = query.eq("id", requested);
  } else {
    query = query.eq("partner_user_id", req.user!.userId);
  }

  const { data, error } = await query.maybeSingle();
  if (error) throw toApiError(error);
  return data ? { id: data.id as string, row: data } : null;
}

function noFranchise(res: Response) {
  return res.status(404).json({
    success: false,
    error: {
      code: "NO_FRANCHISE",
      message:
        "This account is not linked to a franchise. An administrator can link it when " +
        "activating the franchise."
    }
  });
}

async function countFor(table: string, franchiseId: string, extra: Record<string, unknown> = {}) {
  let query = getSupabase()
    .from(table)
    .select("*", { count: "exact", head: true })
    .eq("franchise_id", franchiseId);

  for (const [column, value] of Object.entries(extra)) {
    query = Array.isArray(value) ? query.in(column, value) : query.eq(column, value);
  }

  const { count, error } = await query;
  if (error) throw toApiError(error);
  return count ?? 0;
}

// GET /api/partner/summary
router.get("/summary", authenticateJWT, async (req: AuthenticatedRequest, res, next) => {
  try {
    const franchise = await resolveFranchise(req);
    if (!franchise) return noFranchise(res);

    const supabase = getSupabase();
    const ownerId =
      (franchise.row.partner_user_id as string | null) || req.user!.userId;

    const aggregated = await rpcJson<{
      activeLeadsCount: number;
      wonCustomersCount: number;
      activeQuotationsCount: number;
      runningProjectsCount: number;
      stockCount: number;
      totalRevenueInr: number;
      earnedProfitShare: number;
    }>("partner_summary_metrics", {
      p_franchise_id: franchise.id,
      p_salesperson_id: ownerId
    });

    let activeLeadsCount = Number(aggregated?.activeLeadsCount) || 0;
    let wonCustomersCount = Number(aggregated?.wonCustomersCount) || 0;
    let activeQuotationsCount = Number(aggregated?.activeQuotationsCount) || 0;
    let runningProjectsCount = Number(aggregated?.runningProjectsCount) || 0;
    let stockCount = Number(aggregated?.stockCount) || 0;
    let totalRevenueInr = Number(aggregated?.totalRevenueInr) || 0;
    let earnedProfitShare = Number(aggregated?.earnedProfitShare) || 0;

    if (!aggregated) {
      const [leads, customers, quotations, projects, stock, financials] = await Promise.all([
        (async () => {
          const { count, error } = await supabase
            .from("leads")
            .select("*", { count: "exact", head: true })
            .eq("salesperson_id", ownerId)
            .not("status", "in", '("CONVERTED","NOT_INTERESTED")');
          if (error) throw toApiError(error);
          return count ?? 0;
        })(),
        countFor("customers", franchise.id),
        countFor("quotations", franchise.id, { status: "GENERATED" }),
        countFor("services", franchise.id, { status: "COMPLETED" }),
        countFor("inventory", franchise.id),
        rpcJson<{ totalRevenueInr: number; earnedProfitShare: number }>(
          "partner_financials",
          { p_franchise_id: franchise.id }
        )
      ]);
      activeLeadsCount = leads;
      wonCustomersCount = customers;
      activeQuotationsCount = quotations;
      runningProjectsCount = projects;
      stockCount = stock;
      totalRevenueInr = Number(financials?.totalRevenueInr) || 0;
      earnedProfitShare = Number(financials?.earnedProfitShare) || 0;
    }

    const row = franchise.row as any;

    // The franchise owner's name, not the caller's. Staff inspecting a partner via
    // ?franchiseId= would otherwise see their own name on the partner's dashboard.
    let partnerName = req.user!.name;
    if (row.partner_user_id) {
      if (row.partner_user_id === req.user!.userId) {
        partnerName = req.user!.name;
      } else {
        const { data: owner } = await supabase
          .from("profiles")
          .select("name")
          .eq("id", row.partner_user_id)
          .maybeSingle();
        if (owner?.name) partnerName = owner.name as string;
      }
    }

    res.json({
      success: true,
      data: {
        franchiseId: franchise.id,
        franchiseNumber: row.franchise_number,
        partnerName,
        contactEmail: row.contact_email ?? null,
        status: row.status,
        activationDate: row.activation_date,
        storeLaunchDate: row.store_launch_date,
        activeLeadsCount,
        wonCustomersCount,
        activeQuotationsCount,
        runningProjectsCount,
        stockCount,
        totalRevenueInr,
        earnedProfitShare
      }
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/partner/leads
router.get("/leads", authenticateJWT, async (req: AuthenticatedRequest, res, next) => {
  try {
    const franchise = await resolveFranchise(req);
    if (!franchise) return noFranchise(res);

    const { search, status, page, limit } = req.query;
    // Leads have no franchise_id column; they hang off the partner as salesperson.
    // HQ inspecting with ?franchiseId= must see that partner's captures, not HQ's.
    const ownerId =
      (franchise.row.partner_user_id as string | null) || req.user!.userId;

    const result = await listRows("leads", {
      filters: { salesperson_id: ownerId, status },
      searchColumns: ["lead_number", "name", "phone", "business_name", "city"],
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

// GET /api/partner/quotations
router.get("/quotations", authenticateJWT, async (req: AuthenticatedRequest, res, next) => {
  try {
    const franchise = await resolveFranchise(req);
    if (!franchise) return noFranchise(res);

    const result = await listRows("quotations", {
      filters: { franchise_id: franchise.id, status: req.query.status },
      searchColumns: ["quotation_number"],
      searchTerm: req.query.search,
      orderBy: "created_at",
      page: req.query.page,
      limit: req.query.limit,
      select: "*, customer:customers(id, name, phone, city)"
    });

    res.json({ success: true, data: result.data, meta: result.meta });
  } catch (err) {
    next(err);
  }
});

// GET /api/partner/orders
router.get("/orders", authenticateJWT, async (req: AuthenticatedRequest, res, next) => {
  try {
    const franchise = await resolveFranchise(req);
    if (!franchise) return noFranchise(res);

    const result = await listRows("sales_orders", {
      filters: { franchise_id: franchise.id, status: req.query.status },
      orderBy: "created_at",
      page: req.query.page,
      limit: req.query.limit,
      select: "*, customer:customers(id, name, phone, city)"
    });

    res.json({ success: true, data: result.data, meta: result.meta });
  } catch (err) {
    next(err);
  }
});

// GET /api/partner/customers
router.get("/customers", authenticateJWT, async (req: AuthenticatedRequest, res, next) => {
  try {
    const franchise = await resolveFranchise(req);
    if (!franchise) return noFranchise(res);

    const result = await listRows("customers", {
      filters: { franchise_id: franchise.id },
      searchColumns: ["name", "phone", "city"],
      searchTerm: req.query.search,
      orderBy: "created_at",
      page: req.query.page,
      limit: req.query.limit
    });

    res.json({ success: true, data: result.data, meta: result.meta });
  } catch (err) {
    next(err);
  }
});

// GET /api/partner/projects — completed and in-flight service installations
router.get("/projects", authenticateJWT, async (req: AuthenticatedRequest, res, next) => {
  try {
    const franchise = await resolveFranchise(req);
    if (!franchise) return noFranchise(res);

    const result = await listRows("services", {
      filters: { franchise_id: franchise.id, status: req.query.status },
      orderBy: "created_at",
      page: req.query.page,
      limit: req.query.limit,
      select: "*, customer:customers(id, name, phone, city)"
    });

    res.json({ success: true, data: result.data, meta: result.meta });
  } catch (err) {
    next(err);
  }
});

// GET /api/partner/onboarding — the 12-task activation checklist
router.get("/onboarding", authenticateJWT, async (req: AuthenticatedRequest, res, next) => {
  try {
    const franchise = await resolveFranchise(req);
    if (!franchise) return noFranchise(res);

    const { data, error } = await getSupabase()
      .from("onboarding_tasks")
      .select("*")
      .eq("franchise_id", franchise.id)
      .order("created_at", { ascending: true })
      .limit(24);

    if (error) throw toApiError(error);

    const tasks = camelize<any[]>(data ?? []);
    const done = tasks.filter((t) => t.status === "COMPLETED").length;

    res.json({
      success: true,
      data: {
        tasks,
        completed: done,
        total: tasks.length,
        percentComplete: tasks.length ? Math.round((done / tasks.length) * 100) : 0
      }
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/partner/stock — this franchise's inventory
router.get("/stock", authenticateJWT, async (req: AuthenticatedRequest, res, next) => {
  try {
    const franchise = await resolveFranchise(req);
    if (!franchise) return noFranchise(res);

    const result = await listRows("inventory", {
      filters: { franchise_id: franchise.id },
      orderBy: "updated_at",
      page: req.query.page,
      limit: req.query.limit,
      select: "*, product:products(id, sku, name, selling_price, image_url)"
    });

    // available_quantity is derived, never stored, so it cannot drift.
    const rows = result.data.map((row: any) => ({
      ...row,
      availableQuantity: Math.max(0, (row.quantity ?? 0) - (row.reservedQuantity ?? 0))
    }));

    res.json({ success: true, count: rows.length, data: rows, meta: result.meta });
  } catch (err) {
    next(err);
  }
});

// POST /api/partner/leads — franchisee captures a field lead into their own pipeline.
router.post(
  "/leads",
  authenticateJWT,
  validateBody(createLeadSchema),
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const franchise = await resolveFranchise(req);
      if (!franchise) return noFranchise(res);

      const { name, phone, city, state } = req.body ?? {};
      if (!name || !phone || !city || !state) {
        throw validationError("Name, phone, city and state are required");
      }

      const body = req.body ?? {};
      const ownerId =
        (franchise.row.partner_user_id as string | null) || req.user!.userId;
      const territoryId =
        body.territoryId || (franchise.row.territory_id as string | null) || null;
      const lead = await insertRowWithUniqueRetry<any>("leads", () => ({
        lead_number: generateLeadNumber(),
        source: body.source || "PARTNER_STORE",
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
        salesperson_id: ownerId,
        territory_id: territoryId,
        status: body.status || "NEW",
        priority: body.priority || "MEDIUM",
        notes: body.notes || null,
        potential_score: Number.parseInt(String(body.potentialScore ?? 75), 10) || 75
      }));

      audit(req, {
        action: "LEAD_CREATED",
        entityType: "leads",
        entityId: lead.id,
        details: { leadNumber: lead.leadNumber, source: "partner" }
      });

      res.status(201).json({
        success: true,
        data: lead,
        message: `Lead ${lead.leadNumber} created`
      });
    } catch (err) {
      next(err);
    }
  }
);

// POST /api/partner/customers — scoped to the caller's franchise.
router.post("/customers", authenticateJWT, async (req: AuthenticatedRequest, res, next) => {
  try {
    const franchise = await resolveFranchise(req);
    if (!franchise) return noFranchise(res);

    const body = req.body ?? {};
    const { name, phone, address, city } = body;
    if (!name || !phone || !address || !city) {
      throw validationError("Name, phone, address and city are required");
    }

    const customer = await insertRow("customers", {
      franchise_id: franchise.id,
      name,
      phone,
      email: body.email || null,
      address,
      city,
      state: body.state || null,
      customer_type: body.customerType || "RESIDENTIAL"
    });

    audit(req, {
      action: "CUSTOMER_CREATED",
      entityType: "customers",
      entityId: (customer as any).id,
      details: { franchiseId: franchise.id }
    });

    res.status(201).json({
      success: true,
      data: customer,
      message: "Customer created"
    });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/partner/onboarding/:taskId — partner completes their own checklist items.
router.patch(
  "/onboarding/:taskId",
  authenticateJWT,
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const franchise = await resolveFranchise(req);
      if (!franchise) return noFranchise(res);

      const { status, notes } = req.body ?? {};
      const allowed = ["PENDING", "COMPLETED"];
      if (!status || !allowed.includes(String(status))) {
        throw validationError(`status must be one of ${allowed.join(", ")}`);
      }

      const updates: Record<string, unknown> = { status };
      if (notes) updates.notes = notes;
      updates.completed_at = status === "COMPLETED" ? new Date().toISOString() : null;

      const { data, error } = await getSupabase()
        .from("onboarding_tasks")
        .update(updates)
        .eq("id", req.params.taskId)
        .eq("franchise_id", franchise.id)
        .select()
        .maybeSingle();

      if (error) throw toApiError(error);
      if (!data) {
        return res.status(404).json({
          success: false,
          error: { code: "NOT_FOUND", message: "Onboarding task not found on this franchise" }
        });
      }

      audit(req, {
        action: "ONBOARDING_TASK_UPDATED",
        entityType: "onboarding_tasks",
        entityId: data.id,
        details: { franchiseId: franchise.id, status: data.status }
      });

      res.json({
        success: true,
        data: camelize(data),
        message: "Onboarding task updated"
      });
    } catch (err) {
      next(err);
    }
  }
);

// POST /api/partner/stock — IN/OUT against this franchise's inventory.
router.post("/stock", authenticateJWT, async (req: AuthenticatedRequest, res, next) => {
  try {
    const franchise = await resolveFranchise(req);
    if (!franchise) return noFranchise(res);

    const { productId, type, quantity, referenceNumber, notes } = req.body ?? {};
    if (!productId || !type || quantity === undefined) {
      throw validationError("Product ID, type and quantity are required");
    }

    const qty = Number.parseInt(String(quantity), 10);
    if (!Number.isFinite(qty) || qty < 0) {
      throw validationError("Quantity must be zero or greater");
    }

    const mappedType =
      type === "IN" || type === "PURCHASE"
        ? "PURCHASE"
        : type === "OUT" || type === "SALE"
          ? "SALE"
          : type;

    const { data, error } = await getSupabase().rpc("record_stock_transaction", {
      p_product_id: productId,
      p_franchise_id: franchise.id,
      p_type: mappedType,
      p_quantity: qty,
      p_reference_number: referenceNumber || null,
      p_notes: notes || null,
      p_created_by: req.user!.userId
    });

    if (error) throw toApiError(error);

    audit(req, {
      action: "STOCK_MOVEMENT",
      entityType: "inventory",
      entityId: productId,
      details: { type: mappedType, quantity: qty, franchiseId: franchise.id }
    });

    res.status(201).json({
      success: true,
      data: camelize(data),
      message: "Stock movement recorded"
    });
  } catch (err) {
    next(err);
  }
});

export default router;
