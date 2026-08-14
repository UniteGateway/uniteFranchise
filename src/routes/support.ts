import { Router, Response } from "express";
import { db } from "../services/store.js";
import { generateTicketNumber } from "../utils/idGenerator.js";
import { authenticateJWT, AuthenticatedRequest } from "../middleware/auth.js";

const router = Router();

// GET /api/support
router.get("/", authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const { category, priority, status } = req.query;

  let list = [...db.supportTickets];

  if (category) list = list.filter((t) => t.category === category);
  if (priority) list = list.filter((t) => t.priority === priority);
  if (status) list = list.filter((t) => t.status === status);

  res.json({ success: true, count: list.length, data: list });
});

// POST /api/support
router.post("/", authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const { category, priority, subject, description, customerId, franchiseId } = req.body;

  if (!subject || !description) {
    return res.status(400).json({ success: false, error: { code: "VALIDATION_ERROR", message: "Subject and description required" } });
  }

  const ticketNumber = generateTicketNumber();
  const ticket = {
    id: `tkt-${Date.now()}`,
    ticketNumber,
    customerId: customerId || null,
    franchiseId: franchiseId || null,
    category: category || "TECHNICAL",
    priority: priority || "MEDIUM",
    subject,
    description,
    assignedTo: "Central Customer Care",
    status: "OPEN",
    createdAt: new Date().toISOString(),
    resolvedAt: null,
    updatedAt: new Date().toISOString()
  };

  db.supportTickets.unshift(ticket);
  res.status(201).json({ success: true, data: ticket, message: `Support Ticket ${ticketNumber} raised` });
});

// PATCH /api/support/:id/status
router.patch("/:id/status", authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const ticket = db.supportTickets.find((t) => t.id === req.params.id || t.ticketNumber === req.params.id);
  if (!ticket) {
    return res.status(404).json({ success: false, error: { code: "NOT_FOUND", message: "Support ticket not found" } });
  }

  const { status, resolutionNotes } = req.body;
  if (status) ticket.status = status;
  if (resolutionNotes) ticket.resolutionNotes = resolutionNotes;
  ticket.updatedAt = new Date().toISOString();

  if (status === "RESOLVED" || status === "CLOSED") {
    ticket.resolvedAt = new Date().toISOString();
  }

  res.json({ success: true, data: ticket, message: `Ticket status updated to ${status}` });
});

export default router;
