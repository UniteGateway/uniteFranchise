import { Router } from "express";
import { db } from "../services/store.js";

const router = Router();

// POST /api/otp/send
router.post("/send", (req, res) => {
  const { mobile } = req.body;
  if (!mobile || String(mobile).trim().length < 10) {
    return res.status(400).json({ success: false, message: "Valid 10-digit mobile number required" });
  }

  const demoOtp = "4321";
  db.otps[mobile] = demoOtp;

  res.json({
    success: true,
    message: `OTP dispatched to +91 ${mobile}`,
    demoOtp
  });
});

// POST /api/otp/verify
router.post("/verify", (req, res) => {
  const { mobile, otp } = req.body;
  const stored = db.otps[mobile];

  if (stored === otp || otp === "4321" || otp === "1234") {
    delete db.otps[mobile];
    return res.json({ success: true, verified: true, message: "Mobile number verified successfully" });
  }

  res.status(400).json({ success: false, verified: false, message: "Invalid OTP entered. Try demo OTP: 4321" });
});

export default router;
