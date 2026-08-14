import { Router, Response } from "express";
import { db } from "../services/store.js";
import { authenticateJWT, AuthenticatedRequest } from "../middleware/auth.js";

const router = Router();

// GET /api/notifications
router.get("/", authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const userNotifs = db.notifications.filter((n) => n.userId === req.user?.userId);
  res.json({ success: true, count: userNotifs.length, data: userNotifs });
});

export default router;
