import { Router } from "express";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { config } from "../config/index.js";
import { getSupabase, toApiError } from "../lib/supabase.js";
import { sendOtp } from "../services/whatsappService.js";
import { validateBody, otpSendSchema, otpVerifySchema } from "../middleware/validate.js";
import { otpLimiter, otpVerifyLimiter } from "../middleware/rateLimit.js";

const router = Router();

const OTP_TTL_MINUTES = 10;
const MAX_ATTEMPTS = 5;
const RESEND_WINDOW_SECONDS = 60;

function normalizeMobile(value: unknown): string | null {
  const digits = String(value ?? "").replace(/\D/g, "");
  // Indian mobile numbers, optionally carrying the 91 country code.
  if (digits.length === 10) return digits;
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  return null;
}

// POST /api/otp/send
router.post("/send", otpLimiter, validateBody(otpSendSchema), async (req, res, next) => {
  try {
    const mobile = normalizeMobile(req.body?.mobile);
    if (!mobile) {
      return res.status(400).json({
        success: false,
        message: "A valid 10-digit mobile number is required"
      });
    }

    const supabase = getSupabase();

    // Basic resend throttle so the endpoint cannot be used to spam a number.
    const { data: recent, error: recentError } = await supabase
      .from("otp_challenges")
      .select("created_at")
      .eq("phone", mobile)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (recentError) throw toApiError(recentError);

    if (recent) {
      const elapsed = (Date.now() - new Date(recent.created_at).getTime()) / 1000;
      if (elapsed < RESEND_WINDOW_SECONDS) {
        return res.status(429).json({
          success: false,
          message: `Please wait ${Math.ceil(RESEND_WINDOW_SECONDS - elapsed)}s before requesting another OTP`
        });
      }
    }

    // crypto.randomInt is uniform, unlike Math.random-based digit generation.
    const code = String(crypto.randomInt(0, 1_000_000)).padStart(6, "0");
    const codeHash = await bcrypt.hash(code, 10);

    // Any earlier unconsumed challenge for this number is retired.
    await supabase
      .from("otp_challenges")
      .update({ consumed_at: new Date().toISOString() })
      .eq("phone", mobile)
      .is("consumed_at", null);

    const { error: insertError } = await supabase.from("otp_challenges").insert({
      phone: mobile,
      code_hash: codeHash,
      expires_at: new Date(Date.now() + OTP_TTL_MINUTES * 60_000).toISOString()
    });

    if (insertError) throw toApiError(insertError);

    const delivery = await sendOtp(mobile, code);

    // The code is never returned in the response. In development, where no delivery
    // channel is configured, it is logged to the server console instead so the flow
    // stays testable without weakening the API.
    if (!delivery.delivered && config.nodeEnv !== "production") {
      console.log(`[otp] development code for ${mobile}: ${code}`);
    }

    if (!delivery.delivered && config.nodeEnv === "production") {
      return res.status(502).json({
        success: false,
        message: "Could not deliver the OTP. Please try again."
      });
    }

    const message =
      delivery.channel === "whatsapp"
        ? `OTP sent on WhatsApp to +91 ${mobile}`
        : delivery.channel === "sms"
          ? `OTP sent by SMS to +91 ${mobile}`
          : `OTP dispatched to +91 ${mobile}`;

    res.json({
      success: true,
      message,
      channel: delivery.channel,
      expiresInSeconds: OTP_TTL_MINUTES * 60,
      // Tells the frontend to surface the "check the server log" hint locally.
      devMode: !delivery.delivered
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/otp/verify
router.post("/verify", otpVerifyLimiter, validateBody(otpVerifySchema), async (req, res, next) => {
  try {
    const mobile = normalizeMobile(req.body?.mobile);
    const otp = String(req.body?.otp ?? "").trim();

    if (!mobile || !otp) {
      return res.status(400).json({
        success: false,
        verified: false,
        message: "Mobile number and OTP are required"
      });
    }

    const supabase = getSupabase();

    const { data: challenge, error } = await supabase
      .from("otp_challenges")
      .select("*")
      .eq("phone", mobile)
      .is("consumed_at", null)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) throw toApiError(error);

    if (!challenge) {
      return res.status(400).json({
        success: false,
        verified: false,
        message: "No pending OTP for this number. Request a new one."
      });
    }

    if (new Date(challenge.expires_at).getTime() < Date.now()) {
      return res.status(400).json({
        success: false,
        verified: false,
        message: "This OTP has expired. Request a new one."
      });
    }

    if (challenge.attempts >= MAX_ATTEMPTS) {
      await supabase
        .from("otp_challenges")
        .update({ consumed_at: new Date().toISOString() })
        .eq("id", challenge.id);

      return res.status(429).json({
        success: false,
        verified: false,
        message: "Too many incorrect attempts. Request a new OTP."
      });
    }

    const matches = await bcrypt.compare(otp, challenge.code_hash);

    if (!matches) {
      await supabase
        .from("otp_challenges")
        .update({ attempts: challenge.attempts + 1 })
        .eq("id", challenge.id);

      return res.status(400).json({
        success: false,
        verified: false,
        message: "Incorrect OTP",
        attemptsRemaining: MAX_ATTEMPTS - (challenge.attempts + 1)
      });
    }

    await supabase
      .from("otp_challenges")
      .update({ consumed_at: new Date().toISOString() })
      .eq("id", challenge.id);

    res.json({
      success: true,
      verified: true,
      message: "Mobile number verified successfully"
    });
  } catch (err) {
    next(err);
  }
});

export default router;
