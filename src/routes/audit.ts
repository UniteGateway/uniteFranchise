import { Router, Response } from "express";
import { db } from "../services/store.js";
import { authenticateJWT, requireRoles, AuthenticatedRequest } from "../middleware/auth.js";

const router = Router();

// GET /api/audit-logs
router.get("/", authenticateJWT, requireRoles("SUPER_ADMIN", "ADMIN"), (_req: AuthenticatedRequest, res: Response) => {
  res.json({ success: true, count: db.auditLogs.length, data: db.auditLogs });
});

export default router;
