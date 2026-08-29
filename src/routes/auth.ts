import { randomUUID } from "node:crypto";
import { Router, Response } from "express";
import { config } from "../config/index.js";
import {
  getSupabase,
  createAuthClient,
  createSessionClient,
  toApiError
} from "../lib/supabase.js";
import { camelize } from "../lib/caseMap.js";
import { authenticateJWT, requireRoles, AuthenticatedRequest } from "../middleware/auth.js";
import {
  validateBody,
  loginSchema,
  registerSchema,
  refreshSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
  mfaVerifySchema,
  mfaEnrollSchema,
  mfaConfirmSchema,
  mfaUnenrollSchema
} from "../middleware/validate.js";
import {
  loginLimiter,
  registerLimiter,
  refreshLimiter,
  passwordResetLimiter,
  otpVerifyLimiter
} from "../middleware/rateLimit.js";

const router = Router();

// Roles a self-service signup may take. Anything more privileged has to be granted by
// an admin through /api/users, so a client cannot post its own role and become
// SUPER_ADMIN — which is exactly what the previous implementation allowed.
const SELF_SIGNUP_ROLE = "FRANCHISE_PARTNER";

function invalidCredentials(res: Response) {
  return res.status(401).json({
    success: false,
    error: { code: "INVALID_CREDENTIALS", message: "Invalid email or password" }
  });
}

const MFA_TICKET_TTL_MS = 5 * 60_000;
const useMemoryMfa =
  process.env.NODE_ENV === "test" || process.env.VITEST === "true" || process.env.VITEST === "1";

interface PendingMfa {
  userId: string;
  accessToken: string;
  refreshToken: string;
  factorId: string;
  challengeId: string;
  expiresAt: number;
}

const memoryMfa = new Map<string, PendingMfa>();

async function storePendingMfa(pending: Omit<PendingMfa, "expiresAt">): Promise<string> {
  const ticket = randomUUID();
  const expiresAt = Date.now() + MFA_TICKET_TTL_MS;
  const row = { ...pending, expiresAt };

  if (useMemoryMfa) {
    memoryMfa.set(ticket, row);
    return ticket;
  }

  const { error } = await getSupabase().from("mfa_pending").insert({
    id: ticket,
    user_id: pending.userId,
    access_token: pending.accessToken,
    refresh_token: pending.refreshToken,
    factor_id: pending.factorId,
    challenge_id: pending.challengeId,
    expires_at: new Date(expiresAt).toISOString()
  });
  if (error) throw toApiError(error);
  return ticket;
}

async function loadPendingMfa(ticket: string): Promise<PendingMfa | null> {
  if (useMemoryMfa) {
    const row = memoryMfa.get(ticket);
    if (!row) return null;
    if (row.expiresAt <= Date.now()) {
      memoryMfa.delete(ticket);
      return null;
    }
    return row;
  }

  const { data, error } = await getSupabase()
    .from("mfa_pending")
    .select("*")
    .eq("id", ticket)
    .maybeSingle();
  if (error) throw toApiError(error);
  if (!data) return null;
  const expiresAt = new Date(data.expires_at).getTime();
  if (expiresAt <= Date.now()) {
    await getSupabase().from("mfa_pending").delete().eq("id", ticket);
    return null;
  }
  return {
    userId: data.user_id,
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    factorId: data.factor_id,
    challengeId: data.challenge_id,
    expiresAt
  };
}

async function deletePendingMfa(ticket: string): Promise<void> {
  if (useMemoryMfa) {
    memoryMfa.delete(ticket);
    return;
  }
  await getSupabase().from("mfa_pending").delete().eq("id", ticket);
}

function factorIsVerifiedTotp(factor: {
  status?: string;
  factor_type?: string;
  factorType?: string;
}): boolean {
  const type = factor.factor_type ?? factor.factorType;
  return factor.status === "verified" && type === "totp";
}

// POST /api/auth/register
//
// Not a public signup. Creating an account is an admin action (POST /api/users is the
// same path with an explicit role). Leaving this anonymous let anyone mint a
// FRANCHISE_PARTNER login that was not tied to an activated franchise.
router.post(
  "/register",
  registerLimiter,
  authenticateJWT,
  requireRoles("SUPER_ADMIN", "ADMIN"),
  validateBody(registerSchema),
  async (req, res, next) => {
  try {
    const { name, email, phone, password } = req.body ?? {};

    if (!email || !password || !name) {
      return res.status(400).json({
        success: false,
        error: { code: "VALIDATION_ERROR", message: "Name, email and password are required" }
      });
    }

    if (String(password).length < 8) {
      return res.status(400).json({
        success: false,
        error: {
          code: "WEAK_PASSWORD",
          message: "Password must be at least 8 characters long"
        }
      });
    }

    const supabase = getSupabase();
    const normalizedEmail = String(email).toLowerCase().trim();

    // Creating the user with the admin API lets us set app_metadata.role atomically,
    // so the account can never exist in a state where its role is client-controlled.
    const { data: created, error: createError } = await supabase.auth.admin.createUser({
      email: normalizedEmail,
      password,
      email_confirm: true,
      app_metadata: { role: SELF_SIGNUP_ROLE, name },
      user_metadata: { name, phone: phone ?? null }
    });

    if (createError || !created.user) {
      const alreadyExists = /already|registered|exists/i.test(createError?.message ?? "");
      return res.status(alreadyExists ? 409 : 400).json({
        success: false,
        error: {
          code: alreadyExists ? "USER_EXISTS" : "REGISTRATION_FAILED",
          message: alreadyExists
            ? "An account with this email already exists"
            : (createError?.message ?? "Could not create the account")
        }
      });
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .insert({
        id: created.user.id,
        name,
        email: normalizedEmail,
        phone: phone ?? null,
        role: SELF_SIGNUP_ROLE
      })
      .select()
      .single();

    if (profileError) {
      // Don't leave an auth user with no profile behind.
      await supabase.auth.admin.deleteUser(created.user.id);
      throw toApiError(profileError);
    }

    // Sign the new user in so registration returns a usable session, same as before.
    const authClient = createAuthClient();
    const { data: session } = await authClient.auth.signInWithPassword({
      email: normalizedEmail,
      password
    });

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: {
        user: camelize(profile),
        accessToken: session?.session?.access_token ?? null,
        refreshToken: session?.session?.refresh_token ?? null,
        expiresAt: session?.session?.expires_at ?? null
      }
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/login
router.post("/login", loginLimiter, validateBody(loginSchema), async (req, res, next) => {
  try {
    const { email, password } = req.body ?? {};

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: { code: "VALIDATION_ERROR", message: "Email and password are required" }
      });
    }

    const authClient = createAuthClient();
    const { data, error } = await authClient.auth.signInWithPassword({
      email: String(email).toLowerCase().trim(),
      password
    });

    if (error || !data.session || !data.user) {
      return invalidCredentials(res);
    }

    const supabase = getSupabase();

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select()
      .eq("id", data.user.id)
      .single();

    if (profileError || !profile) {
      return res.status(403).json({
        success: false,
        error: {
          code: "NO_PROFILE",
          message: "This account has no profile. Contact an administrator."
        }
      });
    }

    if (profile.status !== "ACTIVE") {
      return res.status(403).json({
        success: false,
        error: { code: "ACCOUNT_INACTIVE", message: "This account has been deactivated" }
      });
    }

    // If this account has a verified TOTP factor, hold the AAL1 session server-side
    // until the code is checked. Returning the tokens here would let the client skip MFA.
    const mfa = authClient.auth.mfa;
    if (typeof mfa?.getAuthenticatorAssuranceLevel === "function") {
      const { data: aal } = await mfa.getAuthenticatorAssuranceLevel();
      if (aal?.nextLevel === "aal2" && aal.currentLevel !== "aal2") {
        const { data: factors } = await mfa.listFactors();
        const totp = (factors?.totp ?? []).find((factor) => factor.status === "verified");
        if (totp) {
          const { data: challenge, error: challengeError } = await mfa.challenge({
            factorId: totp.id
          });
          if (challengeError || !challenge?.id) {
            return res.status(503).json({
              success: false,
              error: {
                code: "MFA_CHALLENGE_FAILED",
                message: "Could not start the authenticator challenge. Try again."
              }
            });
          }

          const ticket = await storePendingMfa({
            userId: data.user.id,
            accessToken: data.session.access_token,
            refreshToken: data.session.refresh_token,
            factorId: totp.id,
            challengeId: challenge.id
          });

          return res.json({
            success: true,
            data: { mfaRequired: true, ticket }
          });
        }
      }
    }

    await supabase
      .from("profiles")
      .update({ last_login_at: new Date().toISOString() })
      .eq("id", data.user.id);

    res.json({
      success: true,
      message: "Login successful",
      data: {
        user: camelize(profile),
        accessToken: data.session.access_token,
        refreshToken: data.session.refresh_token,
        expiresAt: data.session.expires_at,
        mfaEnrolled: false
      }
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/me
router.get("/me", authenticateJWT, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { data, error } = await getSupabase()
      .from("profiles")
      .select()
      .eq("id", req.user!.userId)
      .single();

    if (error || !data) {
      return res.status(404).json({
        success: false,
        error: { code: "NOT_FOUND", message: "User profile not found" }
      });
    }

    let mfaEnrolled = false;
    try {
      const listed = await getSupabase().auth.admin.mfa.listFactors({
        userId: req.user!.userId
      });
      const factors =
        listed.data?.factors ??
        (listed.data as { totp?: Array<{ status?: string; factor_type?: string }> } | null)
          ?.totp ??
        [];
      mfaEnrolled = factors.some((factor) => factorIsVerifiedTotp(factor));
    } catch {
      // MFA status is advisory; a listFactors failure must not block /me.
    }

    res.json({ success: true, data: { ...camelize(data), mfaEnrolled } });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/refresh
router.post("/refresh", refreshLimiter, validateBody(refreshSchema), async (req, res, next) => {
  try {
    const { refreshToken } = req.body ?? {};
    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        error: { code: "MISSING_TOKEN", message: "Refresh token is required" }
      });
    }

    const authClient = createAuthClient();
    const { data, error } = await authClient.auth.refreshSession({
      refresh_token: refreshToken
    });

    if (error || !data.session) {
      return res.status(401).json({
        success: false,
        error: {
          code: "INVALID_REFRESH_TOKEN",
          message: "Invalid or expired refresh token"
        }
      });
    }

    res.json({
      success: true,
      data: {
        accessToken: data.session.access_token,
        refreshToken: data.session.refresh_token,
        expiresAt: data.session.expires_at
      }
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/logout
router.post("/logout", authenticateJWT, async (req: AuthenticatedRequest, res, next) => {
  try {
    // Revokes every refresh token for the user, so the session cannot be resumed.
    await getSupabase().auth.admin.signOut(req.accessToken!, "global");
    res.json({ success: true, message: "Signed out" });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/forgot-password
router.post("/forgot-password", passwordResetLimiter, validateBody(forgotPasswordSchema), async (req, res, next) => {
  try {
    const { email } = req.body ?? {};
    if (!email) {
      return res.status(400).json({
        success: false,
        error: { code: "VALIDATION_ERROR", message: "Email is required" }
      });
    }

    // Errors are deliberately swallowed so the response cannot be used to discover
    // which email addresses have accounts.
    await createAuthClient().auth.resetPasswordForEmail(String(email).toLowerCase().trim(), {
      redirectTo: `${config.frontendUrl}/reset-password`
    });

    res.json({
      success: true,
      message: `If an account exists for ${email}, a password reset link has been sent.`
    });
  } catch {
    res.json({
      success: true,
      message: `If an account exists for ${req.body?.email}, a password reset link has been sent.`
    });
  }
});

// POST /api/auth/reset-password
//
// Called with the access token Supabase puts in the reset link's URL fragment. The
// frontend passes it as a Bearer token, and we update that user's password.
router.post(
  "/reset-password",
  authenticateJWT,
  validateBody(resetPasswordSchema),
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const { newPassword } = req.body ?? {};

      if (!newPassword || String(newPassword).length < 8) {
        return res.status(400).json({
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            message: "A new password of at least 8 characters is required"
          }
        });
      }

      const { error } = await getSupabase().auth.admin.updateUserById(req.user!.userId, {
        password: newPassword
      });

      if (error) {
        return res.status(400).json({
          success: false,
          error: { code: "RESET_FAILED", message: error.message }
        });
      }

      // Recovery already tells the user to sign in again. Kill every other session so a
      // stolen refresh token cannot keep using the old password.
      await getSupabase().auth.admin.signOut(req.accessToken!, "global");

      res.json({
        success: true,
        message: "Password updated successfully. Please sign in with your new password."
      });
    } catch (err) {
      next(err);
    }
  }
);

// POST /api/auth/change-password
router.post(
  "/change-password",
  authenticateJWT,
  validateBody(changePasswordSchema),
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const { currentPassword, newPassword } = req.body;

      const authClient = createAuthClient();
      const { error: checkError } = await authClient.auth.signInWithPassword({
        email: req.user!.email,
        password: currentPassword
      });
      if (checkError) return invalidCredentials(res);

      const { error } = await getSupabase().auth.admin.updateUserById(req.user!.userId, {
        password: newPassword
      });
      if (error) {
        return res.status(400).json({
          success: false,
          error: { code: "CHANGE_FAILED", message: error.message }
        });
      }

      await getSupabase().auth.admin.signOut(req.accessToken!, "others");

      res.json({
        success: true,
        message: "Password updated. Other sessions have been signed out."
      });
    } catch (err) {
      next(err);
    }
  }
);

// POST /api/auth/mfa/verify — completes a password+TOTP login.
router.post(
  "/mfa/verify",
  otpVerifyLimiter,
  validateBody(mfaVerifySchema),
  async (req, res, next) => {
    try {
      const { ticket, code } = req.body;
      const pending = await loadPendingMfa(ticket);
      if (!pending) {
        return res.status(401).json({
          success: false,
          error: {
            code: "MFA_EXPIRED",
            message: "This sign-in challenge expired. Enter your password again."
          }
        });
      }

      const client = await createSessionClient(pending.accessToken, pending.refreshToken);
      const { data, error } = await client.auth.mfa.verify({
        factorId: pending.factorId,
        challengeId: pending.challengeId,
        code
      });

      if (error || !data?.access_token || !data.user) {
        return res.status(401).json({
          success: false,
          error: { code: "MFA_INVALID", message: "That code is not valid." }
        });
      }

      await deletePendingMfa(ticket);

      const supabase = getSupabase();
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select()
        .eq("id", data.user.id)
        .single();

      if (profileError || !profile || profile.status !== "ACTIVE") {
        return res.status(403).json({
          success: false,
          error: {
            code: "ACCOUNT_INACTIVE",
            message: "This account has been deactivated"
          }
        });
      }

      await supabase
        .from("profiles")
        .update({ last_login_at: new Date().toISOString() })
        .eq("id", data.user.id);

      res.json({
        success: true,
        message: "Login successful",
        data: {
          user: camelize(profile),
          accessToken: data.access_token,
          refreshToken: data.refresh_token,
          expiresAt: Math.floor(Date.now() / 1000) + (data.expires_in ?? 3600),
          mfaEnrolled: true
        }
      });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/auth/mfa/status
router.get("/mfa/status", authenticateJWT, async (req: AuthenticatedRequest, res, next) => {
  try {
    const listed = await getSupabase().auth.admin.mfa.listFactors({
      userId: req.user!.userId
    });
    if (listed.error) {
      return res.status(400).json({
        success: false,
        error: { code: "MFA_STATUS_FAILED", message: listed.error.message }
      });
    }
    const factors = listed.data?.factors ?? [];
    res.json({
      success: true,
      data: {
        enrolled: factors.some((factor) => factorIsVerifiedTotp(factor)),
        factors: factors.map((factor) => ({
          id: factor.id,
          type: factor.factor_type,
          status: factor.status,
          friendlyName: factor.friendly_name
        }))
      }
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/mfa/enroll
router.post(
  "/mfa/enroll",
  authenticateJWT,
  validateBody(mfaEnrollSchema),
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const client = await createSessionClient(req.accessToken!, req.body.refreshToken);
      const { data: existing } = await client.auth.mfa.listFactors();
      const verified = (existing?.totp ?? []).find((factor) => factor.status === "verified");
      if (verified) {
        return res.status(409).json({
          success: false,
          error: {
            code: "MFA_ALREADY_ENROLLED",
            message: "An authenticator is already registered on this account."
          }
        });
      }

      for (const leftover of existing?.all ?? []) {
        if (leftover.factor_type === "totp" && leftover.status === "unverified") {
          await client.auth.mfa.unenroll({ factorId: leftover.id });
        }
      }

      const { data, error } = await client.auth.mfa.enroll({
        factorType: "totp",
        friendlyName: req.body.friendlyName || "Authenticator"
      });
      if (error || !data) {
        return res.status(400).json({
          success: false,
          error: { code: "MFA_ENROLL_FAILED", message: error?.message ?? "Could not start enrolment" }
        });
      }

      res.json({
        success: true,
        data: {
          factorId: data.id,
          qrCode: data.totp.qr_code,
          secret: data.totp.secret,
          uri: data.totp.uri
        }
      });
    } catch (err) {
      next(err);
    }
  }
);

// POST /api/auth/mfa/confirm
router.post(
  "/mfa/confirm",
  authenticateJWT,
  validateBody(mfaConfirmSchema),
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const client = await createSessionClient(req.accessToken!, req.body.refreshToken);
      const { data: challenge, error: challengeError } = await client.auth.mfa.challenge({
        factorId: req.body.factorId
      });
      if (challengeError || !challenge?.id) {
        return res.status(400).json({
          success: false,
          error: {
            code: "MFA_CHALLENGE_FAILED",
            message: challengeError?.message ?? "Could not start the authenticator challenge"
          }
        });
      }

      const { data, error } = await client.auth.mfa.verify({
        factorId: req.body.factorId,
        challengeId: challenge.id,
        code: req.body.code
      });
      if (error || !data?.access_token) {
        return res.status(401).json({
          success: false,
          error: { code: "MFA_INVALID", message: "That code is not valid." }
        });
      }

      res.json({
        success: true,
        message: "Authenticator registered",
        data: {
          accessToken: data.access_token,
          refreshToken: data.refresh_token,
          expiresAt: Math.floor(Date.now() / 1000) + (data.expires_in ?? 3600),
          mfaEnrolled: true
        }
      });
    } catch (err) {
      next(err);
    }
  }
);

// POST /api/auth/mfa/unenroll
router.post(
  "/mfa/unenroll",
  authenticateJWT,
  validateBody(mfaUnenrollSchema),
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const client = await createSessionClient(req.accessToken!, req.body.refreshToken);
      const { error } = await client.auth.mfa.unenroll({ factorId: req.body.factorId });
      if (error) {
        return res.status(400).json({
          success: false,
          error: { code: "MFA_UNENROLL_FAILED", message: error.message }
        });
      }
      res.json({ success: true, message: "Authenticator removed" });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
