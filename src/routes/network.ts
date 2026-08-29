import { Router, Response } from "express";
import { getSupabase, toApiError } from "../lib/supabase.js";
import { camelize } from "../lib/caseMap.js";
import { listRows, listAll, insertRow, notFound, validationError, rpcJson } from "../lib/query.js";
import { authenticateJWT, requireRoles, AuthenticatedRequest } from "../middleware/auth.js";
import { audit } from "../lib/audit.js";
import { NETWORK_ROLES } from "../lib/roles.js";

const router = Router();

router.use(authenticateJWT, requireRoles(...NETWORK_ROLES));

/** Short unique-ish reference for a new record. */
const ref = (prefix: string) =>
  `${prefix}-${Date.now().toString(36).toUpperCase()}${Math.floor(Math.random() * 900 + 100)}`;

/**
 * National network — multi-state operations.
 *
 * Replaces /api/v1/national/*, which served src/data/phase5Data.ts. Zones, warehouses,
 * shipments and technician jobs are now real tables; the aggregate view is computed from
 * them rather than from a hardcoded metrics object.
 */

// GET /api/network/overview
router.get("/overview", authenticateJWT, async (_req: AuthenticatedRequest, res, next) => {
  try {
    const aggregated = await rpcJson<{
      zones: number;
      warehouses: number;
      franchises: number;
      activeFranchises: number;
      statesLive: number;
      territories: number;
      shipmentsInTransit: number;
      openTechnicianJobs: number;
    }>("network_overview_metrics");

    if (aggregated) {
      res.json({
        success: true,
        data: {
          zones: Number(aggregated.zones) || 0,
          warehouses: Number(aggregated.warehouses) || 0,
          franchises: Number(aggregated.franchises) || 0,
          activeFranchises: Number(aggregated.activeFranchises) || 0,
          statesLive: Number(aggregated.statesLive) || 0,
          territories: Number(aggregated.territories) || 0,
          shipmentsInTransit: Number(aggregated.shipmentsInTransit) || 0,
          openTechnicianJobs: Number(aggregated.openTechnicianJobs) || 0
        }
      });
      return;
    }

    const supabase = getSupabase();
    const count = async (table: string, filters: Record<string, unknown> = {}) => {
      let q = supabase.from(table).select("*", { count: "exact", head: true });
      for (const [k, v] of Object.entries(filters)) {
        q = Array.isArray(v) ? q.in(k, v) : q.eq(k, v);
      }
      const { count: c, error } = await q;
      if (error) throw toApiError(error);
      return c ?? 0;
    };

    const [zones, warehouses, franchises, activeFranchises, inTransit, openJobs, territories] =
      await Promise.all([
        count("zones"),
        count("warehouses", { active: true }),
        count("franchises"),
        count("franchises", { status: "ACTIVE" }),
        count("shipments", { status: ["DISPATCHED", "IN_TRANSIT"] }),
        count("technician_jobs", { status: ["SCHEDULED", "IN_PROGRESS"] }),
        count("territories")
      ]);

    res.json({
      success: true,
      data: {
        zones,
        warehouses,
        franchises,
        activeFranchises,
        statesLive: 0,
        territories,
        shipmentsInTransit: inTransit,
        openTechnicianJobs: openJobs
      }
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/network/zones
router.get("/zones", authenticateJWT, async (_req: AuthenticatedRequest, res, next) => {
  try {
    res.json({ success: true, data: await listAll("zones", "name") });
  } catch (err) {
    next(err);
  }
});

// POST /api/network/zones
router.post(
  "/zones",
  authenticateJWT,
  requireRoles("SUPER_ADMIN", "ADMIN"),
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const { name, code, states } = req.body ?? {};
      if (!name) throw validationError("Zone name is required");

      const zone = await insertRow("zones", {
        name,
        code: code || null,
        states: Array.isArray(states) ? states : []
      });

      audit(req, { action: "TERRITORY_CREATED", entityType: "zones", entityId: (zone as any).id, details: { name } });
      res.status(201).json({ success: true, data: zone, message: "Zone created" });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/network/warehouses
router.get("/warehouses", authenticateJWT, async (req: AuthenticatedRequest, res, next) => {
  try {
    const result = await listRows("warehouses", {
      filters: { zone_id: req.query.zoneId, tier: req.query.tier },
      orderBy: "name",
      ascending: true,
      page: req.query.page,
      limit: req.query.limit,
      select: "*, zone:zones(id, name)"
    });
    res.json({ success: true, data: result.data, meta: result.meta });
  } catch (err) {
    next(err);
  }
});

// POST /api/network/warehouses
router.post(
  "/warehouses",
  authenticateJWT,
  requireRoles("SUPER_ADMIN", "ADMIN", "STOCK_MANAGER"),
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const b = req.body ?? {};
      if (!b.name) throw validationError("Warehouse name is required");

      const warehouse = await insertRow("warehouses", {
        code: b.code || ref("WH"),
        name: b.name,
        tier: b.tier || "REGIONAL",
        zone_id: b.zoneId || null,
        city: b.city || null,
        state: b.state || null,
        address: b.address || null,
        capacity_sq_ft: b.capacitySqFt ? Number.parseInt(String(b.capacitySqFt), 10) : null,
        active: true
      });

      res.status(201).json({ success: true, data: warehouse, message: "Warehouse added" });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/network/shipments
router.get("/shipments", authenticateJWT, async (req: AuthenticatedRequest, res, next) => {
  try {
    const result = await listRows("shipments", {
      filters: { status: req.query.status, to_franchise_id: req.query.franchiseId },
      searchColumns: ["shipment_number", "carrier", "tracking_reference"],
      searchTerm: req.query.search,
      orderBy: "created_at",
      page: req.query.page,
      limit: req.query.limit,
      select: "*, fromWarehouse:warehouses!shipments_from_warehouse_id_fkey(id, name, code)"
    });
    res.json({ success: true, data: result.data, meta: result.meta });
  } catch (err) {
    next(err);
  }
});

// POST /api/network/shipments
router.post(
  "/shipments",
  authenticateJWT,
  requireRoles("SUPER_ADMIN", "ADMIN", "STOCK_MANAGER"),
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const b = req.body ?? {};
      // The database enforces exactly-one-destination too; checking here produces a
      // readable message instead of a raw constraint violation.
      const destinations = [b.toFranchiseId, b.toWarehouseId].filter(Boolean).length;
      if (destinations !== 1) {
        throw validationError("Provide exactly one of toFranchiseId or toWarehouseId");
      }

      const shipment = await insertRow("shipments", {
        shipment_number: b.shipmentNumber || ref("SHP"),
        from_warehouse_id: b.fromWarehouseId || null,
        to_franchise_id: b.toFranchiseId || null,
        to_warehouse_id: b.toWarehouseId || null,
        status: "PREPARING",
        carrier: b.carrier || null,
        tracking_reference: b.trackingReference || null,
        items: Array.isArray(b.items) ? b.items : [],
        notes: b.notes || null
      });

      res.status(201).json({ success: true, data: shipment, message: "Shipment created" });
    } catch (err) {
      next(err);
    }
  }
);

// PATCH /api/network/shipments/:id/status
router.patch(
  "/shipments/:id/status",
  authenticateJWT,
  requireRoles("SUPER_ADMIN", "ADMIN", "STOCK_MANAGER"),
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const { status } = req.body ?? {};
      if (!status) throw validationError("Status is required");

      const now = new Date().toISOString();
      const updates: Record<string, unknown> = { status };
      if (status === "DISPATCHED") updates.dispatched_at = now;
      if (status === "DELIVERED") updates.delivered_at = now;

      const { data, error } = await getSupabase()
        .from("shipments")
        .update(updates)
        .eq("id", req.params.id)
        .select()
        .maybeSingle();

      if (error) throw toApiError(error);
      if (!data) throw notFound("Shipment");

      res.json({ success: true, data: camelize(data), message: `Shipment ${status}` });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/network/jobs
router.get("/jobs", authenticateJWT, async (req: AuthenticatedRequest, res, next) => {
  try {
    const result = await listRows("technician_jobs", {
      filters: {
        status: req.query.status,
        franchise_id: req.query.franchiseId,
        job_type: req.query.jobType
      },
      searchColumns: ["job_number"],
      searchTerm: req.query.search,
      orderBy: "scheduled_at",
      page: req.query.page,
      limit: req.query.limit,
      select: "*, customer:customers(id, name, city)"
    });
    res.json({ success: true, data: result.data, meta: result.meta });
  } catch (err) {
    next(err);
  }
});

// POST /api/network/jobs
router.post("/jobs", authenticateJWT, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const b = req.body ?? {};
    const job = await insertRow("technician_jobs", {
      job_number: b.jobNumber || ref("JOB"),
      franchise_id: b.franchiseId || null,
      customer_id: b.customerId || null,
      technician_id: b.technicianId || null,
      job_type: b.jobType || "INSTALLATION",
      status: "SCHEDULED",
      priority: b.priority || "MEDIUM",
      scheduled_at: b.scheduledAt ? new Date(String(b.scheduledAt)).toISOString() : null,
      capacity_kw: b.capacityKw ?? null,
      notes: b.notes || null
    });

    res.status(201).json({ success: true, data: job, message: "Job scheduled" });
  } catch (err) {
    next(err);
  }
});

export default router;
