import { Router, Response } from "express";
import { listRows } from "../lib/query.js";
import { authenticateJWT, requireRoles, AuthenticatedRequest } from "../middleware/auth.js";

const router = Router();

// GET /api/audit-logs
router.get(
  "/",
  authenticateJWT,
  requireRoles("SUPER_ADMIN", "ADMIN"),
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const { action, entityType, entityId, actorId, search, page, limit } = req.query;

      const result = await listRows("audit_logs", {
        filters: {
          action,
          entity_type: entityType,
          entity_id: entityId,
          actor_id: actorId
        },
        searchColumns: ["action", "actor_name", "entity_type"],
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
  }
);

export default router;
