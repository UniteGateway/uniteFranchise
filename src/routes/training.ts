import { Router, Response } from "express";
import { db } from "../services/store.js";
import { authenticateJWT, AuthenticatedRequest } from "../middleware/auth.js";

const router = Router();

// GET /api/training/programs
router.get("/programs", (_req, res) => {
  res.json({ success: true, count: db.trainingPrograms.length, data: db.trainingPrograms });
});

// POST /api/training/enroll
router.post("/enroll", authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const { programId, franchiseId } = req.body;
  if (!programId) {
    return res.status(400).json({ success: false, error: { code: "VALIDATION_ERROR", message: "Program ID required" } });
  }

  const enrollment = {
    id: `tenr-${Date.now()}`,
    programId,
    userId: req.user?.userId || null,
    franchiseId: franchiseId || null,
    status: "ENROLLED",
    enrolledAt: new Date().toISOString(),
    completedAt: null
  };

  db.trainingEnrollments.push(enrollment);
  res.status(201).json({ success: true, data: enrollment, message: "Enrolled in training program successfully" });
});

export default router;
