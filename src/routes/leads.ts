import { Router, Response } from "express";
import { db } from "../services/store.js";
import { generateLeadNumber } from "../utils/idGenerator.js";
import { authenticateJWT, AuthenticatedRequest } from "../middleware/auth.js";

const router = Router();

// GET /api/leads
router.get("/", authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const { status, salespersonId, search, city, state, page = "1", limit = "20", sort = "newest" } = req.query;

  let list = [...db.leads];

  if (status) {
    list = list.filter((l) => l.status === status);
  }

  if (salespersonId) {
    list = list.filter((l) => l.salespersonId === salespersonId);
  }

  if (city) {
    list = list.filter((l) => l.city.toLowerCase() === String(city).toLowerCase());
  }

  if (state) {
    list = list.filter((l) => l.state.toLowerCase() === String(state).toLowerCase());
  }

  if (search) {
    const q = String(search).toLowerCase();
    list = list.filter(
      (l) =>
        l.leadNumber.toLowerCase().includes(q) ||
        l.name.toLowerCase().includes(q) ||
        l.phone.includes(q) ||
        l.businessName?.toLowerCase().includes(q) ||
        l.city.toLowerCase().includes(q)
    );
  }

  if (sort === "newest") {
    list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  const pageNum = parseInt(String(page), 10);
  const limitNum = parseInt(String(limit), 10);
  const total = list.length;
  const paginated = list.slice((pageNum - 1) * limitNum, pageNum * limitNum);

  res.json({
    success: true,
    data: paginated,
    meta: {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum)
    }
  });
});

// GET /api/leads/:id
router.get("/:id", authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const lead = db.leads.find((l) => l.id === req.params.id || l.leadNumber === req.params.id);
  if (!lead) {
    return res.status(404).json({ success: false, error: { code: "NOT_FOUND", message: "Lead not found" } });
  }

  const history = db.leadStatusHistory.filter((h) => h.leadId === lead.id);
  const followUps = db.followUps.filter((f) => f.leadId === lead.id);

  res.json({ success: true, data: { ...lead, history, followUps } });
});

// POST /api/leads
router.post("/", authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const { name, phone, whatsapp, email, city, state, district, pincode, businessName, businessType, source, priority, notes } = req.body;

  if (!name || !phone || !city || !state) {
    return res.status(400).json({
      success: false,
      error: { code: "VALIDATION_ERROR", message: "Name, phone, city and state are required" }
    });
  }

  const leadNumber = generateLeadNumber();
  const newLead = {
    id: `lead-${Date.now()}`,
    leadNumber,
    source: source || "FIELD_VISIT",
    name,
    phone,
    whatsapp: whatsapp || phone,
    email: email || null,
    city,
    state,
    district: district || city,
    pincode: pincode || null,
    businessName: businessName || null,
    businessType: businessType || "ELECTRICAL_STORE",
    salespersonId: req.user?.userId || "usr-salesexec",
    territoryId: req.body.territoryId || null,
    status: req.body.status || "NEW",
    priority: priority || "MEDIUM",
    notes: notes || null,
    potentialScore: req.body.potentialScore || 75,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  db.leads.unshift(newLead);

  // Initial audit history
  db.leadStatusHistory.push({
    id: `hist-${Date.now()}`,
    leadId: newLead.id,
    fromStatus: null,
    toStatus: newLead.status,
    changedBy: req.user?.name || "Sales Executive",
    notes: "Lead captured via field app",
    createdAt: new Date().toISOString()
  });

  res.status(201).json({
    success: true,
    data: newLead,
    message: `Lead ${leadNumber} created successfully`
  });
});

// PATCH /api/leads/:id
router.patch("/:id", authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const lead = db.leads.find((l) => l.id === req.params.id);
  if (!lead) {
    return res.status(404).json({ success: false, error: { code: "NOT_FOUND", message: "Lead not found" } });
  }

  const fields = ["name", "phone", "whatsapp", "email", "city", "state", "district", "pincode", "businessName", "businessType", "priority", "notes", "potentialScore"];
  fields.forEach((f) => {
    if (req.body[f] !== undefined) {
      (lead as any)[f] = req.body[f];
    }
  });

  lead.updatedAt = new Date().toISOString();
  res.json({ success: true, data: lead, message: "Lead details updated" });
});

// POST /api/leads/:id/assign
router.post("/:id/assign", authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const lead = db.leads.find((l) => l.id === req.params.id);
  if (!lead) {
    return res.status(404).json({ success: false, error: { code: "NOT_FOUND", message: "Lead not found" } });
  }

  const { salespersonId } = req.body;
  if (!salespersonId) {
    return res.status(400).json({ success: false, error: { code: "VALIDATION_ERROR", message: "Salesperson ID required" } });
  }

  lead.salespersonId = salespersonId;
  lead.updatedAt = new Date().toISOString();

  res.json({ success: true, data: lead, message: "Lead assigned successfully" });
});

// POST /api/leads/:id/status
router.post("/:id/status", authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const lead = db.leads.find((l) => l.id === req.params.id);
  if (!lead) {
    return res.status(404).json({ success: false, error: { code: "NOT_FOUND", message: "Lead not found" } });
  }

  const { status, notes } = req.body;
  if (!status) {
    return res.status(400).json({ success: false, error: { code: "VALIDATION_ERROR", message: "Status is required" } });
  }

  const fromStatus = lead.status;
  lead.status = status;
  lead.updatedAt = new Date().toISOString();

  db.leadStatusHistory.push({
    id: `hist-${Date.now()}`,
    leadId: lead.id,
    fromStatus,
    toStatus: status,
    changedBy: req.user?.name || "User",
    notes: notes || `Status updated from ${fromStatus} to ${status}`,
    createdAt: new Date().toISOString()
  });

  res.json({ success: true, data: lead, message: `Lead status changed to ${status}` });
});

export default router;
