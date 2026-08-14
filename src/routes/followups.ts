import { Router, Response } from "express";
import { db } from "../services/store.js";
import { authenticateJWT, AuthenticatedRequest } from "../middleware/auth.js";

const router = Router();

// GET /api/followups
router.get("/", authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const { leadId, salespersonId, status, date } = req.query;

  let list = [...db.followUps];

  if (leadId) {
    list = list.filter((f) => f.leadId === leadId);
  }

  if (salespersonId) {
    list = list.filter((f) => f.salespersonId === salespersonId);
  }

  if (status) {
    list = list.filter((f) => f.status === status);
  }

  if (date) {
    list = list.filter((f) => f.scheduledAt.startsWith(String(date)));
  }

  list.sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime());

  res.json({ success: true, count: list.length, data: list });
});

// POST /api/followups
router.post("/", authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const { leadId, type, scheduledAt, notes } = req.body;

  if (!leadId || !scheduledAt) {
    return res.status(400).json({ success: false, error: { code: "VALIDATION_ERROR", message: "Lead ID and scheduledAt date are required" } });
  }

  const followup = {
    id: `flw-${Date.now()}`,
    leadId,
    salespersonId: req.user?.userId || "usr-salesexec",
    type: type || "CALL",
    scheduledAt,
    notes: notes || "Follow-up scheduled",
    status: "PENDING",
    completedAt: null,
    createdAt: new Date().toISOString()
  };

  db.followUps.push(followup);
  res.status(201).json({ success: true, data: followup, message: "Follow-up scheduled successfully" });
});

// PATCH /api/followups/:id
router.patch("/:id", authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const followup = db.followUps.find((f) => f.id === req.params.id);
  if (!followup) {
    return res.status(404).json({ success: false, error: { code: "NOT_FOUND", message: "Follow-up not found" } });
  }

  const { status, notes } = req.body;
  if (status) followup.status = status;
  if (notes) followup.notes = notes;
  if (status === "COMPLETED") followup.completedAt = new Date().toISOString();

  res.json({ success: true, data: followup, message: "Follow-up updated" });
});

export default router;
