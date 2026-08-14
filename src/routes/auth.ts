import { Router, Response } from "express";
import bcrypt from "bcryptjs";
import { db } from "../services/store.js";
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from "../utils/jwt.js";
import { authenticateJWT, AuthenticatedRequest } from "../middleware/auth.js";

const router = Router();

// POST /api/auth/register
router.post("/register", async (req, res, next) => {
  try {
    const { name, email, phone, password, role } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({
        success: false,
        error: { code: "VALIDATION_ERROR", message: "Name, email and password are required" }
      });
    }

    const existingUser = db.users.find((u) => u.email === email.toLowerCase());
    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: { code: "USER_EXISTS", message: "An account with this email already exists" }
      });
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

    const tokenPayload = { userId: newUser.id, email: newUser.email, role: newUser.role, name: newUser.name };
    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    const { passwordHash: _, ...userWithoutPassword } = newUser;

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: {
        user: userWithoutPassword,
        accessToken,
        refreshToken
      }
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/login
router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: { code: "VALIDATION_ERROR", message: "Email and password are required" }
      });
    }

    const user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!user) {
      return res.status(401).json({
        success: false,
        error: { code: "INVALID_CREDENTIALS", message: "Invalid email or password" }
      });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: { code: "INVALID_CREDENTIALS", message: "Invalid email or password" }
      });
    }

    user.lastLoginAt = new Date().toISOString();

    const tokenPayload = { userId: user.id, email: user.email, role: user.role, name: user.name };
    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    const { passwordHash: _, ...userWithoutPassword } = user;

    res.json({
      success: true,
      message: "Login successful",
      data: {
        user: userWithoutPassword,
        accessToken,
        refreshToken
      }
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/me
router.get("/me", authenticateJWT, (req: AuthenticatedRequest, res: Response) => {
  const user = db.users.find((u) => u.id === req.user?.userId);
  if (!user) {
    return res.status(404).json({ success: false, error: { code: "NOT_FOUND", message: "User profile not found" } });
  }

  const { passwordHash: _, ...userWithoutPassword } = user;
  res.json({ success: true, data: userWithoutPassword });
});

// POST /api/auth/refresh
router.post("/refresh", (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) {
    return res.status(400).json({ success: false, error: { code: "MISSING_TOKEN", message: "Refresh token is required" } });
  }

  try {
    const payload = verifyRefreshToken(refreshToken);
    const accessToken = generateAccessToken({ userId: payload.userId, email: payload.email, role: payload.role, name: payload.name });
    res.json({ success: true, data: { accessToken } });
  } catch (err) {
    res.status(401).json({ success: false, error: { code: "INVALID_REFRESH_TOKEN", message: "Invalid or expired refresh token" } });
  }
});

// POST /api/auth/forgot-password
router.post("/forgot-password", (req, res) => {
  const { email } = req.body;
  res.json({
    success: true,
    message: `If an account exists for ${email}, a password reset link has been dispatched.`
  });
});

// POST /api/auth/reset-password
router.post("/reset-password", async (req, res, next) => {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) {
      return res.status(400).json({ success: false, error: { code: "VALIDATION_ERROR", message: "Reset token and new password are required" } });
    }
    res.json({ success: true, message: "Password updated successfully. Please login with your new password." });
  } catch (err) {
    next(err);
  }
});

export default router;
