import { Request, Response, NextFunction } from "express";
import { createHash } from "node:crypto";
import { getSupabase } from "../lib/supabase.js";

/**
 * Fixed-window rate limiting.
 *
 * In production the counters live in Postgres (`consume_rate_limit`), so two app
 * instances share one budget. NODE_ENV=test keeps the original in-process Map so the
 * unit tests do not need a database. If the RPC is missing or errors, the in-process
 * map is the fallback rather than failing the request open.
 */

interface Window {
  count: number;
  resetAt: number;
}

interface LimiterOptions {
  /** Window length in milliseconds. */
  windowMs: number;
  /** Requests permitted per key per window. */
  max: number;
  /** Distinguishes one limiter's buckets from another's. */
  name: string;
  /**
   * Count only failed responses. Used for login, so a person legitimately signing in
   * repeatedly is never locked out while a credential-stuffing run still is.
   */
  countFailuresOnly?: boolean;
}

type LimitMode = "consume" | "peek" | "hit";

interface LimitDecision {
  allowed: boolean;
  count: number;
  remaining: number;
  retryAfterSeconds: number;
}

const buckets = new Map<string, Window>();
let warnedFallback = false;

const useMemory =
  process.env.NODE_ENV === "test" || process.env.VITEST === "true" || process.env.VITEST === "1";

// Sweep expired windows so the map cannot grow without bound under a spray of unique IPs.
const SWEEP_INTERVAL_MS = 60_000;
const sweeper = setInterval(() => {
  const now = Date.now();
  for (const [key, window] of buckets) {
    if (window.resetAt <= now) buckets.delete(key);
  }
}, SWEEP_INTERVAL_MS);

// Don't hold the event loop open on shutdown.
sweeper.unref?.();

/** Exposed for tests. */
export function resetRateLimits() {
  buckets.clear();
}

/**
 * Identifies the caller.
 *
 * req.ip is only trustworthy when Express is told how many proxies sit in front of it —
 * see `trust proxy` in server.ts. Without that, a client could set X-Forwarded-For and
 * mint a fresh bucket per request.
 */
function clientKey(req: Request, name: string): string {
  const auth = req.headers.authorization;
  // Signed-in callers share an office NAT at HQ. Key by token so 50 staff on one
  // IP are not one 300/min bucket once 10k partners are live.
  if (typeof auth === "string" && auth.length > 16) {
    const digest = createHash("sha256").update(auth).digest("hex").slice(0, 16);
    return `${name}:tok:${digest}`;
  }
  return `${name}:${req.ip ?? "unknown"}`;
}

function consumeMemory(
  key: string,
  max: number,
  windowMs: number,
  mode: LimitMode
): LimitDecision {
  const now = Date.now();
  let window = buckets.get(key);
  if (!window || window.resetAt <= now) {
    window = { count: 0, resetAt: now + windowMs };
    buckets.set(key, window);
  }

  const retryAfterSeconds = Math.max(1, Math.ceil((window.resetAt - now) / 1000));

  if (mode === "peek") {
    return {
      allowed: window.count < max,
      count: window.count,
      remaining: Math.max(0, max - window.count),
      retryAfterSeconds
    };
  }

  window.count += 1;
  const allowed = mode === "hit" ? true : window.count <= max;
  return {
    allowed,
    count: window.count,
    remaining: Math.max(0, max - window.count),
    retryAfterSeconds
  };
}

async function decide(
  key: string,
  max: number,
  windowMs: number,
  mode: LimitMode
): Promise<LimitDecision> {
  if (useMemory) return consumeMemory(key, max, windowMs, mode);

  try {
    const { data, error } = await getSupabase().rpc("consume_rate_limit", {
      p_key: key,
      p_max: max,
      p_window_seconds: Math.max(1, Math.ceil(windowMs / 1000)),
      p_mode: mode
    });
    if (error || data == null) {
      throw error ?? new Error("empty limiter response");
    }
    const row = data as LimitDecision;
    return {
      allowed: Boolean(row.allowed),
      count: Number(row.count) || 0,
      remaining: Number(row.remaining) || 0,
      retryAfterSeconds: Math.max(1, Number(row.retryAfterSeconds) || 1)
    };
  } catch (err) {
    if (!warnedFallback) {
      warnedFallback = true;
      console.warn(
        "[rateLimit] Postgres limiter unavailable, using in-process memory:",
        err instanceof Error ? err.message : err
      );
    }
    return consumeMemory(key, max, windowMs, mode);
  }
}

function reject(res: Response, max: number, retryAfterSeconds: number) {
  res.header("Retry-After", String(retryAfterSeconds));
  res.header("RateLimit-Limit", String(max));
  res.header("RateLimit-Remaining", "0");
  res.header("RateLimit-Reset", String(retryAfterSeconds));

  return res.status(429).json({
    success: false,
    error: {
      code: "RATE_LIMITED",
      message: `Too many requests. Try again in ${retryAfterSeconds} second${
        retryAfterSeconds === 1 ? "" : "s"
      }.`
    }
  });
}

export function rateLimit(options: LimiterOptions) {
  const { windowMs, max, name, countFailuresOnly = false } = options;

  return (req: Request, res: Response, next: NextFunction) => {
    const key = clientKey(req, name);

    void (async () => {
      try {
        const mode: LimitMode = countFailuresOnly ? "peek" : "consume";
        const decision = await decide(key, max, windowMs, mode);

        if (!decision.allowed) {
          reject(res, max, decision.retryAfterSeconds);
          return;
        }

        if (countFailuresOnly) {
          res.on("finish", () => {
            if (res.statusCode >= 400) {
              void decide(key, max, windowMs, "hit");
            }
          });
        }

        res.header("RateLimit-Limit", String(max));
        res.header("RateLimit-Remaining", String(decision.remaining));
        res.header("RateLimit-Reset", String(decision.retryAfterSeconds));
        next();
      } catch (err) {
        next(err);
      }
    })();
  };
}

// ---------------------------------------------------------------------------
// Preset limiters
// ---------------------------------------------------------------------------

/** Sign-in: 10 failed attempts per 15 minutes per IP. */
export const loginLimiter = rateLimit({
  name: "login",
  windowMs: 15 * 60_000,
  max: 10,
  countFailuresOnly: true
});

/** Account creation: 5 per hour per IP. */
export const registerLimiter = rateLimit({
  name: "register",
  windowMs: 60 * 60_000,
  max: 5
});

/** OTP send: 5 per 15 minutes per IP, on top of the per-number window in Postgres. */
export const otpLimiter = rateLimit({
  name: "otp",
  windowMs: 15 * 60_000,
  max: 5
});

/** OTP verification attempts: 20 per 15 minutes per IP. */
export const otpVerifyLimiter = rateLimit({
  name: "otp-verify",
  windowMs: 15 * 60_000,
  max: 20
});

/** Public application submission: 5 per hour per IP. */
export const applicationLimiter = rateLimit({
  name: "application",
  windowMs: 60 * 60_000,
  max: 5
});

/** Password reset requests: 5 per hour per IP. */
export const passwordResetLimiter = rateLimit({
  name: "password-reset",
  windowMs: 60 * 60_000,
  max: 5
});

/** Token refresh: generous, but not unbounded. */
export const refreshLimiter = rateLimit({
  name: "refresh",
  windowMs: 15 * 60_000,
  max: 60
});

/** Blanket ceiling for the rest of the API. */
export const apiLimiter = rateLimit({
  name: "api",
  windowMs: 60_000,
  max: 300
});
