import { Router, Response } from "express";
import { getSupabase, toApiError } from "../lib/supabase.js";
import { camelize } from "../lib/caseMap.js";
import { listRows, insertRow, notFound, validationError } from "../lib/query.js";
import { authenticateJWT, requireRoles, AuthenticatedRequest } from "../middleware/auth.js";

const router = Router();

/**
 * AI governance.
 *
 * The point of this module is accountability: when a machine suggestion influences a
 * decision, there should be a record of what was suggested, how confident it was, and
 * whether a human agreed. Logs are written by whatever feature made the call.
 *
 * There is no model wired up. This records and reviews decisions; it does not make them,
 * and no endpoint here fabricates a prediction.
 */

// GET /api/ai/logs
router.get(
  "/logs",
  authenticateJWT,
  requireRoles("SUPER_ADMIN", "ADMIN", "SALES_MANAGER"),
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const result = await listRows("ai_governance_logs", {
        filters: {
          feature: req.query.feature,
          ...(req.query.reviewed === "true"
            ? { human_reviewed: true }
            : req.query.reviewed === "false"
              ? { human_reviewed: false }
              : {})
        },
        searchColumns: ["feature", "model", "decision"],
        searchTerm: req.query.search,
        orderBy: "created_at",
        page: req.query.page,
        limit: req.query.limit
      });
      res.json({ success: true, data: result.data, meta: result.meta });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/ai/overview
router.get(
  "/overview",
  authenticateJWT,
  requireRoles("SUPER_ADMIN", "ADMIN", "SALES_MANAGER"),
  async (_req: AuthenticatedRequest, res, next) => {
    try {
      const supabase = getSupabase();
      const { data, error } = await supabase
        .from("ai_governance_logs")
        .select("feature, human_reviewed, confidence, latency_ms");

      if (error) throw toApiError(error);

      const rows = data ?? [];
      const byFeature: Record<string, number> = {};
      for (const r of rows) byFeature[r.feature] = (byFeature[r.feature] ?? 0) + 1;

      const withConfidence = rows.filter((r: any) => r.confidence !== null);
      const withLatency = rows.filter((r: any) => r.latency_ms !== null);

      res.json({
        success: true,
        data: {
          totalDecisions: rows.length,
          reviewed: rows.filter((r: any) => r.human_reviewed).length,
          awaitingReview: rows.filter((r: any) => !r.human_reviewed).length,
          byFeature,
          averageConfidence: withConfidence.length
            ? Math.round(
                (withConfidence.reduce((s: number, r: any) => s + Number(r.confidence), 0) /
                  withConfidence.length) * 10
              ) / 10
            : null,
          averageLatencyMs: withLatency.length
            ? Math.round(
                withLatency.reduce((s: number, r: any) => s + Number(r.latency_ms), 0) /
                  withLatency.length
              )
            : null,
          modelConnected: false
        }
      });
    } catch (err) {
      next(err);
    }
  }
);

// POST /api/ai/logs — written by whichever feature invoked a model
router.post("/logs", authenticateJWT, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const b = req.body ?? {};
    if (!b.feature) throw validationError("feature is required");

    const log = await insertRow("ai_governance_logs", {
      feature: b.feature,
      model: b.model || null,
      actor_id: req.user!.userId,
      prompt_summary: b.promptSummary || null,
      output_summary: b.outputSummary || null,
      decision: b.decision || null,
      confidence: b.confidence ?? null,
      latency_ms: b.latencyMs ?? null,
      entity_type: b.entityType || null,
      entity_id: b.entityId || null
    });

    res.status(201).json({ success: true, data: log });
  } catch (err) {
    next(err);
  }
});

// POST /api/ai/logs/:id/review
router.post(
  "/logs/:id/review",
  authenticateJWT,
  requireRoles("SUPER_ADMIN", "ADMIN", "SALES_MANAGER"),
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const { data, error } = await getSupabase()
        .from("ai_governance_logs")
        .update({
          human_reviewed: true,
          reviewed_by: req.user!.userId,
          reviewed_at: new Date().toISOString()
        })
        .eq("id", req.params.id)
        .select()
        .maybeSingle();

      if (error) throw toApiError(error);
      if (!data) throw notFound("Log entry");

      res.json({ success: true, data: camelize(data), message: "Marked reviewed" });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/ai/knowledge
router.get("/knowledge", authenticateJWT, async (req: AuthenticatedRequest, res, next) => {
  try {
    const result = await listRows("knowledge_articles", {
      filters: { category: req.query.category, published: true },
      searchColumns: ["title"],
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

// POST /api/ai/knowledge
router.post(
  "/knowledge",
  authenticateJWT,
  requireRoles("SUPER_ADMIN", "ADMIN", "TECHNICAL_TEAM"),
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const b = req.body ?? {};
      if (!b.title) throw validationError("title is required");

      const slug =
        b.slug ||
        String(b.title).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);

      const article = await insertRow("knowledge_articles", {
        slug,
        title: b.title,
        category: b.category || null,
        body: b.body || null,
        tags: Array.isArray(b.tags) ? b.tags : [],
        author_id: req.user!.userId,
        published: b.published ?? true
      });

      res.status(201).json({ success: true, data: article, message: "Article published" });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
