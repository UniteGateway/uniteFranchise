import { Router, Response } from "express";
import bcrypt from "bcryptjs";
import { db } from "../services/store.js";
import { authenticateJWT, requireRoles, AuthenticatedRequest } from "../middleware/auth.js";

const router = Router();

// GET /api/users
router.get("/", authenticateJWT, requireRoles("SUPER_ADMIN", "ADMIN", "SALES_MANAGER"), (req: AuthenticatedRequest, res: Response) => {
  const { role, status, search, page = "1", limit = "20" } = req.query;

  let list = db.users.map(({ passwordHash: _, ...rest }) => rest);

  if (role) {
    list = list.filter((u) => u.role === role);
  }

  if (status) {
    list = list.filter((u) => u.status === status);
  }

  if (search) {
    const query = String(search).toLowerCase();
    list = list.filter((u) => u.name.toLowerCase().includes(query) || u.email.toLowerCase().includes(query) || u.phone?.includes(query));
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

// GET /api/users/:id
router.get("/:id", authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const user = db.users.find((u) => u.id === req.params.id);
  if (!user) {
    return res.status(404).json({ success: false, error: { code: "NOT_FOUND", message: "User not found" } });
  }
  const { passwordHash: _, ...userWithoutPassword } = user;
  res.json({ success: true, data: userWithoutPassword });
});

// POST /api/users
router.post("/", authenticateJWT, requireRoles("SUPER_ADMIN", "ADMIN"), async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { name, email, phone, role, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, error: { code: "VALIDATION_ERROR", message: "Name, email and password required" } });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const newUser = {
      id: `usr-${Date.now()}`,
      name,
      email: email.toLowerCase(),
      phone: phone || null,
      passwordHash,
      role: role || "SALES_EXECUTIVE",
      status: "ACTIVE",
      createdAt: new Date().toISOString()
    };

    db.users.push(newUser);
    const { passwordHash: _, ...rest } = newUser;
    res.status(201).json({ success: true, data: rest, message: "User created successfully" });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/users/:id
router.patch("/:id", authenticateJWT, requireRoles("SUPER_ADMIN", "ADMIN"), (req: AuthenticatedRequest, res: Response) => {
  const user = db.users.find((u) => u.id === req.params.id);
  if (!user) {
    return res.status(404).json({ success: false, error: { code: "NOT_FOUND", message: "User not found" } });
  }

  const { name, phone, role, status } = req.body;
  if (name) user.name = name;
  if (phone) user.phone = phone;
  if (role) user.role = role;
  if (status) user.status = status;
  user.updatedAt = new Date().toISOString();

  const { passwordHash: _, ...rest } = user;
  res.json({ success: true, data: rest, message: "User profile updated" });
});

export default router;
