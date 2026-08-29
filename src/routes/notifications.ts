import { Router, Response } from "express";
import { getSupabase, toApiError } from "../lib/supabase.js";
import { camelize } from "../lib/caseMap.js";
import { notFound } from "../lib/query.js";
import { authenticateJWT, AuthenticatedRequest } from "../middleware/auth.js";

const router = Router();

// GET /api/notifications
router.get("/", authenticateJWT, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { unreadOnly, limit } = req.query;

    let query = getSupabase()
      .from("notifications")
      .select("*", { count: "exact" })
      .eq("user_id", req.user!.userId);

    if (unreadOnly === "true" || unreadOnly === "1") {
      query = query.is("read_at", null);
    }

    const take = Math.min(100, Math.max(1, Number.parseInt(String(limit ?? "50"), 10) || 50));

    const unreadQuery = getSupabase()
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("user_id", req.user!.userId)
      .is("read_at", null);

    const [{ data, error, count }, unreadResult] = await Promise.all([
      query.order("created_at", { ascending: false }).limit(take),
      unreadQuery
    ]);

    if (error) throw toApiError(error);

    const list = camelize<any[]>(data ?? []);
    const unread =
      unreadResult.error || unreadResult.count == null
        ? list.filter((n) => !n.readAt).length
        : unreadResult.count;
    res.json({
      success: true,
      count: list.length,
      unread,
      total: count ?? list.length,
      data: list
    });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/notifications/:id/read
router.patch(
  "/:id/read",
  authenticateJWT,
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const { data, error } = await getSupabase()
        .from("notifications")
        .update({ read_at: new Date().toISOString() })
        // Scoped to the caller so one user cannot mark another user's notification read.
        .eq("id", req.params.id)
        .eq("user_id", req.user!.userId)
        .select()
        .maybeSingle();

      if (error) throw toApiError(error);
      if (!data) throw notFound("Notification");

      res.json({ success: true, data: camelize(data) });
    } catch (err) {
      next(err);
    }
  }
);

// POST /api/notifications/read-all
router.post(
  "/read-all",
  authenticateJWT,
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const { error } = await getSupabase()
        .from("notifications")
        .update({ read_at: new Date().toISOString() })
        .eq("user_id", req.user!.userId)
        .is("read_at", null);

      if (error) throw toApiError(error);

      res.json({ success: true, message: "All notifications marked as read" });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
