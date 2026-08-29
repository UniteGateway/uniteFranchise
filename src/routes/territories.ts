import { Router, Response } from "express";
import { getSupabase, toApiError } from "../lib/supabase.js";
import { camelize, pickSnake } from "../lib/caseMap.js";
import { listRows, notFound, insertRow, validationError, rpcJson } from "../lib/query.js";
import { authenticateJWT, requireRoles, AuthenticatedRequest } from "../middleware/auth.js";
import { audit } from "../lib/audit.js";

const router = Router();

// GET /api/territories — public; backs the territory directory on the landing page.
router.get("/", async (req, res, next) => {
  try {
    const { state, status, search, page, limit } = req.query;

    const result = await listRows("territories", {
      filters: { status },
      ciFilters: { state },
      searchColumns: ["name", "district", "city"],
      searchTerm: search,
      orderBy: "name",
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
});

// GET /api/territories/summary — tab counts and the state filter, no row dump.
router.get("/summary", async (_req, res, next) => {
  try {
    const [counts, states] = await Promise.all([
      rpcJson<{
        available: number;
        allotted: number;
        reserved: number;
        total: number;
      }>("territory_directory_counts"),
      rpcJson<string[]>("territory_states")
    ]);

    res.json({
      success: true,
      data: {
        available: Number(counts?.available) || 0,
        allotted: Number(counts?.allotted) || 0,
        reserved: Number(counts?.reserved) || 0,
        total: Number(counts?.total) || 0,
        states: Array.isArray(states) ? states : []
      }
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/territories/states
router.get("/states", async (_req, res, next) => {
  try {
    const states = await rpcJson<string[]>("territory_states");
    res.json({ success: true, data: Array.isArray(states) ? states : [] });
  } catch (err) {
    next(err);
  }
});

// POST /api/territories
router.post(
  "/",
  authenticateJWT,
  requireRoles("SUPER_ADMIN", "ADMIN"),
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const { name, state, district } = req.body ?? {};
      if (!name || !state || !district) {
        throw validationError("Name, state and district are required");
      }

      const body = req.body ?? {};
      const territory = await insertRow("territories", {
        name,
        state,
        district,
        city: body.city || null,
        pincode: body.pincode || null,
        status: body.status || "AVAILABLE",
        exclusive: Boolean(body.exclusive),
        rights_type: body.rightsType || null,
        allotted_partner_name: body.allottedPartnerName || null,
        store_name: body.storeName || null,
        store_address: body.storeAddress || null,
        launch_date: body.launchDate || null,
        solar_potential: body.solarPotential || null,
        district_population: body.districtPopulation || null,
        active_company_leads:
          Number.parseInt(String(body.activeCompanyLeads ?? "0"), 10) || 0,
        monthly_revenue_potential: body.monthlyRevenuePotential || null
      });

      audit(req, {
        action: "TERRITORY_CREATED",
        entityType: "territories",
        entityId: (territory as any).id,
        details: { name, state, district }
      });

      res.status(201).json({
        success: true,
        data: territory,
        message: "Territory created successfully"
      });
    } catch (err) {
      next(err);
    }
  }
);

// PATCH /api/territories/:id
router.patch(
  "/:id",
  authenticateJWT,
  requireRoles("SUPER_ADMIN", "ADMIN"),
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const updates = pickSnake(req.body ?? {}, [
        "name",
        "state",
        "district",
        "city",
        "pincode",
        "status",
        "exclusive",
        "assignedFranchiseId",
        "rightsType",
        "allottedPartnerName",
        "storeName",
        "storeAddress",
        "launchDate",
        "solarPotential",
        "districtPopulation",
        "activeCompanyLeads",
        "monthlyRevenuePotential"
      ]);

      if (Object.keys(updates).length === 0) {
        throw validationError("No editable fields supplied");
      }

      const { data, error } = await getSupabase()
        .from("territories")
        .update(updates)
        .eq("id", req.params.id)
        .select()
        .maybeSingle();

      if (error) throw toApiError(error);
      if (!data) throw notFound("Territory");

      audit(req, {
        action: "TERRITORY_UPDATED",
        entityType: "territories",
        entityId: data.id,
        details: { fields: Object.keys(updates) }
      });

      res.json({ success: true, data: camelize(data), message: "Territory updated" });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
