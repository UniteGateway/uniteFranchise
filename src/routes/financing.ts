import { Router, Response } from "express";
import { db } from "../services/store.js";
import { authenticateJWT, AuthenticatedRequest } from "../middleware/auth.js";

const router = Router();

// GET /api/financing/programs
router.get("/programs", (_req, res) => {
  res.json({ success: true, count: db.financingPrograms.length, data: db.financingPrograms });
});

// POST /api/financing/applications
router.post("/applications", authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const { franchiseApplicationId, programId, requestedAmount, notes } = req.body;

  if (!franchiseApplicationId || !programId || !requestedAmount) {
    return res.status(400).json({ success: false, error: { code: "VALIDATION_ERROR", message: "Application ID, program ID and requested amount required" } });
  }

  const app = {
    id: `fnapp-${Date.now()}`,
    franchiseApplicationId,
    programId,
    requestedAmount: parseFloat(requestedAmount),
    status: "SUBMITTED",
    notes: notes || "Financing application submitted to lender desk.",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  db.financingApplications.push(app);
  res.status(201).json({
    success: true,
    data: app,
    message: "Financing assistance application recorded. Note: Subject to lender eligibility and approval."
  });
});

export default router;
