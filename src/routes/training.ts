import { Router, Response } from "express";
import { getSupabase, toApiError } from "../lib/supabase.js";
import { camelize } from "../lib/caseMap.js";
import { listAll, insertRow, validationError } from "../lib/query.js";
import { authenticateJWT, AuthenticatedRequest } from "../middleware/auth.js";

const router = Router();

// GET /api/training/programs — public
router.get("/programs", async (_req, res, next) => {
  try {
    const data = await listAll("training_programs", "title");
    res.json({ success: true, count: data.length, data });
  } catch (err) {
    next(err);
  }
});

// GET /api/training/enrollments
router.get(
  "/enrollments",
  authenticateJWT,
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const { franchiseId } = req.query;

      let query = getSupabase()
        .from("training_enrollments")
        .select("*, program:training_programs(*)");

      // Users see their own enrollments unless they ask for a franchise's.
      if (franchiseId) {
        query = query.eq("franchise_id", franchiseId as string);
      } else {
        query = query.eq("user_id", req.user!.userId);
      }

      const { data, error } = await query.order("enrolled_at", { ascending: false });
      if (error) throw toApiError(error);

      const list = camelize<any[]>(data ?? []);
      res.json({ success: true, count: list.length, data: list });
    } catch (err) {
      next(err);
    }
  }
);

// POST /api/training/enroll
router.post(
  "/enroll",
  authenticateJWT,
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const { programId, franchiseId } = req.body ?? {};
      if (!programId) throw validationError("Program ID is required");

      const enrollment = await insertRow("training_enrollments", {
        program_id: programId,
        user_id: req.user!.userId,
        franchise_id: franchiseId || null,
        status: "ENROLLED"
      });

      res.status(201).json({
        success: true,
        data: enrollment,
        message: "Enrolled in training programme"
      });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
