import { Router, Response } from "express";
import { db } from "../services/store.js";
import { authenticateJWT, requireRoles, AuthenticatedRequest } from "../middleware/auth.js";

const router = Router();

// GET /api/territories
router.get("/", (req, res) => {
  const { state, status, search } = req.query;

  let list = [...db.territories];

  if (state) {
    list = list.filter((t) => t.state.toLowerCase() === String(state).toLowerCase());
  }

  if (status) {
    list = list.filter((t) => t.status === status);
  }

  if (search) {
    const q = String(search).toLowerCase();
    list = list.filter((t) => t.name.toLowerCase().includes(q) || t.district.toLowerCase().includes(q) || t.city?.toLowerCase().includes(q));
  }

  res.json({ success: true, count: list.length, data: list });
});

// POST /api/territories
router.post("/", authenticateJWT, requireRoles("SUPER_ADMIN", "ADMIN"), (req: AuthenticatedRequest, res: Response) => {
  const { name, state, district, city, pincode, status, exclusive } = req.body;

  if (!name || !state || !district) {
    return res.status(400).json({ success: false, error: { code: "VALIDATION_ERROR", message: "Name, state and district are required" } });
  }

  const territory = {
    id: `ter-${Date.now()}`,
    name,
    state,
    district,
    city: city || null,
    pincode: pincode || null,
    status: status || "AVAILABLE",
    exclusive: Boolean(exclusive),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  db.territories.push(territory);
  res.status(201).json({ success: true, data: territory, message: "Territory created successfully" });
});

// PATCH /api/territories/:id
router.patch("/:id", authenticateJWT, requireRoles("SUPER_ADMIN", "ADMIN"), (req: AuthenticatedRequest, res: Response) => {
  const territory = db.territories.find((t) => t.id === req.params.id);
  if (!territory) {
    return res.status(404).json({ success: false, error: { code: "NOT_FOUND", message: "Territory not found" } });
  }

  const { status, exclusive, assignedFranchiseId } = req.body;
  if (status) territory.status = status;
  if (exclusive !== undefined) territory.exclusive = Boolean(exclusive);
  if (assignedFranchiseId !== undefined) territory.assignedFranchiseId = assignedFranchiseId;
  territory.updatedAt = new Date().toISOString();

  res.json({ success: true, data: territory, message: "Territory updated" });
});

export default router;
