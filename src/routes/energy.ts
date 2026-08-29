import { Router, Response } from "express";
import { getSupabase, toApiError } from "../lib/supabase.js";
import { camelize } from "../lib/caseMap.js";
import { listRows, insertRow, notFound, validationError, rpcJson } from "../lib/query.js";
import { authenticateJWT, requireRoles, AuthenticatedRequest } from "../middleware/auth.js";
import { ENERGY_ROLES } from "../lib/roles.js";

const router = Router();

// Partners and field staff cannot scrape the energy exchange. Writes stay on the
// tighter role lists below.
router.use(authenticateJWT, requireRoles(...ENERGY_ROLES));

const ref = (p: string) =>
  `${p}-${Date.now().toString(36).toUpperCase()}${Math.floor(Math.random() * 900 + 100)}`;

/**
 * Unite Energy — renewable project exchange.
 *
 * Replaces /api/v1/energy/*, which served src/data/phase6Data.ts and whose POST handlers
 * echoed records back without storing them. Projects, buyers, requirements and
 * expressions of interest are real tables now.
 *
 * Matching is computed live from capacity, technology and state rather than stored: a
 * cached match set goes stale the moment a project's available capacity changes.
 */

// GET /api/energy/overview
router.get("/overview", authenticateJWT, async (_req: AuthenticatedRequest, res, next) => {
  try {
    const aggregated = await rpcJson<{
      projects: number;
      operationalProjects: number;
      totalSupplyMw: number;
      availableMw: number;
      buyers: number;
      openDemandMw: number;
      expressionsOfInterest: number;
    }>("energy_overview_metrics");

    if (aggregated) {
      res.json({
        success: true,
        data: {
          projects: Number(aggregated.projects) || 0,
          operationalProjects: Number(aggregated.operationalProjects) || 0,
          totalSupplyMw: Number(aggregated.totalSupplyMw) || 0,
          availableMw: Number(aggregated.availableMw) || 0,
          buyers: Number(aggregated.buyers) || 0,
          openDemandMw: Number(aggregated.openDemandMw) || 0,
          expressionsOfInterest: Number(aggregated.expressionsOfInterest) || 0
        }
      });
      return;
    }

    // RPC not applied yet: counts only, never download MW columns to sum in JS.
    const supabase = getSupabase();
    const [projects, operational, buyers, eoi] = await Promise.all([
      supabase.from("energy_projects").select("id", { count: "exact", head: true }),
      supabase.from("energy_projects").select("id", { count: "exact", head: true }).eq("cod_stage", "OPERATIONAL"),
      supabase.from("energy_buyers").select("id", { count: "exact", head: true }),
      supabase.from("energy_eoi").select("id", { count: "exact", head: true })
    ]);
    for (const r of [projects, operational, buyers, eoi]) {
      if (r.error) throw toApiError(r.error);
    }

    res.json({
      success: true,
      data: {
        projects: projects.count ?? 0,
        operationalProjects: operational.count ?? 0,
        totalSupplyMw: 0,
        availableMw: 0,
        buyers: buyers.count ?? 0,
        openDemandMw: 0,
        expressionsOfInterest: eoi.count ?? 0
      }
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/energy/projects
router.get("/projects", authenticateJWT, async (req: AuthenticatedRequest, res, next) => {
  try {
    const result = await listRows("energy_projects", {
      filters: {
        technology: req.query.technology,
        cod_stage: req.query.stage,
        verification_status: req.query.verification
      },
      ciFilters: { state: req.query.state },
      searchColumns: ["name", "developer", "project_code"],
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

// POST /api/energy/projects
router.post(
  "/projects",
  authenticateJWT,
  requireRoles("SUPER_ADMIN", "ADMIN", "TECHNICAL_TEAM"),
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const b = req.body ?? {};
      if (!b.name) throw validationError("Project name is required");

      const total = Number.parseFloat(String(b.totalCapacityMw));
      if (!Number.isFinite(total) || total <= 0) {
        throw validationError("totalCapacityMw must be a positive number");
      }

      const available = b.availableCapacityMw !== undefined
        ? Number.parseFloat(String(b.availableCapacityMw))
        : total;

      if (available > total) {
        throw validationError("availableCapacityMw cannot exceed totalCapacityMw");
      }

      const project = await insertRow("energy_projects", {
        project_code: b.projectCode || ref("EP"),
        name: b.name,
        developer: b.developer || null,
        technology: b.technology || "SOLAR",
        state: b.state || null,
        location: b.location || null,
        total_capacity_mw: total,
        available_capacity_mw: available,
        expected_tariff: b.expectedTariff ?? null,
        commercial_model: b.commercialModel || null,
        cod_stage: b.codStage || "UNDER_CONSTRUCTION",
        grid_connectivity: b.gridConnectivity || null,
        module_technology: b.moduleTechnology || null,
        risk_score: b.riskScore ?? null
      });

      res.status(201).json({ success: true, data: project, message: "Project listed" });
    } catch (err) {
      next(err);
    }
  }
);

// POST /api/energy/projects/:id/verify
router.post(
  "/projects/:id/verify",
  authenticateJWT,
  requireRoles("SUPER_ADMIN", "ADMIN", "TECHNICAL_TEAM"),
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const { verificationStatus } = req.body ?? {};
      const allowed = ["UNVERIFIED", "ESTIMATED", "VERIFIED", "CONTRACTED"];
      if (!allowed.includes(verificationStatus)) {
        throw validationError(`verificationStatus must be one of: ${allowed.join(", ")}`);
      }

      const { data, error } = await getSupabase()
        .from("energy_projects")
        .update({
          verification_status: verificationStatus,
          // A verification claim records who made it — that is the whole point of it.
          verified_by: req.user!.userId,
          verified_at: new Date().toISOString()
        })
        .eq("id", req.params.id)
        .select()
        .maybeSingle();

      if (error) throw toApiError(error);
      if (!data) throw notFound("Project");

      res.json({ success: true, data: camelize(data), message: `Marked ${verificationStatus}` });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/energy/buyers
router.get("/buyers", authenticateJWT, async (req: AuthenticatedRequest, res, next) => {
  try {
    const result = await listRows("energy_buyers", {
      filters: { buyer_type: req.query.buyerType },
      searchColumns: ["name", "city"],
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

// POST /api/energy/buyers
router.post("/buyers", authenticateJWT, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const b = req.body ?? {};
    if (!b.name) throw validationError("Buyer name is required");

    const buyer = await insertRow("energy_buyers", {
      name: b.name,
      buyer_type: b.buyerType || "CI_INDUSTRIAL",
      state: b.state || null,
      city: b.city || null,
      contact_name: b.contactName || null,
      contact_email: b.contactEmail || null,
      contact_phone: b.contactPhone || null,
      sanctioned_load_mw: b.sanctionedLoadMw ?? null
    });

    res.status(201).json({ success: true, data: buyer, message: "Buyer registered" });
  } catch (err) {
    next(err);
  }
});

// GET /api/energy/requirements
router.get("/requirements", authenticateJWT, async (req: AuthenticatedRequest, res, next) => {
  try {
    const result = await listRows("energy_requirements", {
      filters: { status: req.query.status, buyer_id: req.query.buyerId },
      orderBy: "created_at",
      page: req.query.page,
      limit: req.query.limit,
      select: "*, buyer:energy_buyers(id, name, buyer_type, state)"
    });
    res.json({ success: true, data: result.data, meta: result.meta });
  } catch (err) {
    next(err);
  }
});

// POST /api/energy/requirements
router.post("/requirements", authenticateJWT, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const b = req.body ?? {};
    if (!b.buyerId) throw validationError("buyerId is required");

    const capacity = Number.parseFloat(String(b.requiredCapacityMw));
    if (!Number.isFinite(capacity) || capacity <= 0) {
      throw validationError("requiredCapacityMw must be a positive number");
    }

    const requirement = await insertRow("energy_requirements", {
      requirement_code: b.requirementCode || ref("REQ"),
      buyer_id: b.buyerId,
      required_capacity_mw: capacity,
      technology_preference: b.technologyPreference || null,
      state: b.state || null,
      target_tariff: b.targetTariff ?? null,
      commercial_model: b.commercialModel || null,
      notes: b.notes || null
    });

    res.status(201).json({ success: true, data: requirement, message: "Requirement posted" });
  } catch (err) {
    next(err);
  }
});

// GET /api/energy/match/:requirementId
router.get("/match/:requirementId", authenticateJWT, async (req: AuthenticatedRequest, res, next) => {
  try {
    const supabase = getSupabase();

    const { data: requirement, error } = await supabase
      .from("energy_requirements")
      .select("*")
      .eq("id", req.params.requirementId)
      .maybeSingle();

    if (error) throw toApiError(error);
    if (!requirement) throw notFound("Requirement");

    // Only projects that can actually serve the requirement are candidates.
    let query = supabase
      .from("energy_projects")
      .select("*")
      .gte("available_capacity_mw", requirement.required_capacity_mw)
      .neq("cod_stage", "DECOMMISSIONED");

    if (requirement.technology_preference) {
      query = query.eq("technology", requirement.technology_preference);
    }

    const { data: candidates, error: matchError } = await query
      .order("available_capacity_mw", { ascending: false })
      .limit(50);
    if (matchError) throw toApiError(matchError);

    // Ranked, with the reasons shown, so a human can disagree with the ordering.
    const scored = (candidates ?? [])
      .map((p: any) => {
        const reasons: string[] = [];
        let score = 50;

        if (requirement.state && p.state === requirement.state) {
          score += 20;
          reasons.push("same state");
        }
        if (requirement.target_tariff && p.expected_tariff !== null) {
          if (Number(p.expected_tariff) <= Number(requirement.target_tariff)) {
            score += 20;
            reasons.push("within target tariff");
          } else {
            score -= 10;
            reasons.push("above target tariff");
          }
        }
        if (p.cod_stage === "OPERATIONAL") {
          score += 10;
          reasons.push("already operational");
        }
        if (p.verification_status === "VERIFIED") {
          score += 10;
          reasons.push("documents verified");
        }

        return { ...camelize(p), matchScore: Math.max(0, Math.min(100, score)), reasons };
      })
      .sort((a: any, b: any) => b.matchScore - a.matchScore);

    res.json({
      success: true,
      data: { requirement: camelize(requirement), matches: scored, count: scored.length }
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/energy/eoi
router.get("/eoi", authenticateJWT, async (req: AuthenticatedRequest, res, next) => {
  try {
    const result = await listRows("energy_eoi", {
      filters: { status: req.query.status, project_id: req.query.projectId },
      orderBy: "created_at",
      page: req.query.page,
      limit: req.query.limit,
      select: "*, project:energy_projects(id, name, technology, state), requirement:energy_requirements(id, requirement_code)"
    });
    res.json({ success: true, data: result.data, meta: result.meta });
  } catch (err) {
    next(err);
  }
});

// POST /api/energy/eoi
router.post("/eoi", authenticateJWT, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const b = req.body ?? {};
    if (!b.requirementId || !b.projectId) {
      throw validationError("requirementId and projectId are required");
    }

    const capacity = Number.parseFloat(String(b.capacityMw));
    if (!Number.isFinite(capacity) || capacity <= 0) {
      throw validationError("capacityMw must be a positive number");
    }

    // A repeat expression of interest updates the existing one rather than failing on
    // the unique constraint — re-expressing interest is a normal thing to do.
    const { data, error } = await getSupabase()
      .from("energy_eoi")
      .upsert(
        {
          eoi_number: b.eoiNumber || ref("EOI"),
          requirement_id: b.requirementId,
          project_id: b.projectId,
          capacity_mw: capacity,
          offered_tariff: b.offeredTariff ?? null,
          submitted_by: req.user!.userId,
          notes: b.notes || null,
          status: "SUBMITTED"
        },
        { onConflict: "requirement_id,project_id" }
      )
      .select()
      .single();

    if (error) throw toApiError(error);

    res.status(201).json({ success: true, data: camelize(data), message: "Interest recorded" });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/energy/eoi/:id/status
router.patch(
  "/eoi/:id/status",
  authenticateJWT,
  requireRoles("SUPER_ADMIN", "ADMIN", "FINANCE"),
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const { status } = req.body ?? {};
      const allowed = ["SUBMITTED", "UNDER_REVIEW", "ACCEPTED", "REJECTED", "WITHDRAWN"];
      if (!allowed.includes(status)) {
        throw validationError(`status must be one of: ${allowed.join(", ")}`);
      }

      const { data, error } = await getSupabase()
        .from("energy_eoi")
        .update({ status })
        .eq("id", req.params.id)
        .select()
        .maybeSingle();

      if (error) throw toApiError(error);
      if (!data) throw notFound("Expression of interest");

      res.json({ success: true, data: camelize(data), message: `EOI ${status}` });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
