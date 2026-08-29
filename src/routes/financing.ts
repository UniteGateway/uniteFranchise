import { Router, Response } from "express";
import { listAll, listRows, insertRow, validationError } from "../lib/query.js";
import { authenticateJWT, AuthenticatedRequest } from "../middleware/auth.js";

const router = Router();

// GET /api/financing/programs — public
router.get("/programs", async (_req, res, next) => {
  try {
    const data = await listAll("financing_programs", "provider");
    res.json({ success: true, count: data.length, data });
  } catch (err) {
    next(err);
  }
});

// GET /api/financing/applications
router.get(
  "/applications",
  authenticateJWT,
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const { status, programId, page, limit } = req.query;

      const result = await listRows("financing_applications", {
        filters: { status, program_id: programId },
        orderBy: "created_at",
        page,
        limit,
        select: "*, program:financing_programs(*)"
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

// POST /api/financing/applications
router.post(
  "/applications",
  authenticateJWT,
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const { franchiseApplicationId, programId, requestedAmount, notes } = req.body ?? {};

      if (requestedAmount === undefined) {
        throw validationError("Requested amount is required");
      }

      const amount = Number.parseFloat(String(requestedAmount));
      if (!Number.isFinite(amount) || amount <= 0) {
        throw validationError("Requested amount must be a positive number");
      }

      const application = await insertRow("financing_applications", {
        franchise_application_id: franchiseApplicationId || null,
        program_id: programId || null,
        requested_amount: amount,
        status: "SUBMITTED",
        notes: notes || "Financing application submitted to lender desk."
      });

      res.status(201).json({
        success: true,
        data: application,
        message:
          "Financing assistance application recorded. Note: Subject to lender eligibility and approval."
      });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
