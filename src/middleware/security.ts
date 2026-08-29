import { Request, Response, NextFunction } from "express";
import { config } from "../config/index.js";

/**
 * CORS with an explicit origin allowlist.
 *
 * The previous header was `Access-Control-Allow-Origin: *` alongside an allowed
 * Authorization header. Because tokens live in localStorage rather than cookies the
 * browser never attached them automatically, so this was not immediately exploitable —
 * but a wildcard on a credentialed API is still the wrong default, and it forecloses ever
 * moving to cookie auth. Origins come from config; anything else gets no CORS headers and
 * is therefore blocked by the browser.
 */
export function cors(req: Request, res: Response, next: NextFunction) {
  const allowed = new Set(
    [config.appUrl, config.frontendUrl, ...config.extraCorsOrigins]
      .filter(Boolean)
      .map((url) => url.replace(/\/$/, ""))
  );

  const origin = req.headers.origin;

  if (origin && allowed.has(origin.replace(/\/$/, ""))) {
    res.header("Access-Control-Allow-Origin", origin);
    res.header("Access-Control-Allow-Credentials", "true");
    // Responses differ by Origin, so caches must not serve one origin's response to
    // another.
    res.header("Vary", "Origin");
  }

  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
  res.header(
    "Access-Control-Allow-Headers",
    "Origin, X-Requested-With, Content-Type, Accept, Authorization"
  );
  res.header("Access-Control-Max-Age", "600");

  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }

  next();
}

/**
 * Security response headers.
 *
 * Hand-written rather than pulled from a package because the set is small and the CSP
 * has to be exact for this app: a Vite-built SPA that talks only to its own origin, loads
 * remote catalogue images, and must never be framed.
 */
export function securityHeaders(_req: Request, res: Response, next: NextFunction) {
  const isProduction = config.nodeEnv === "production";

  res.header("X-Content-Type-Options", "nosniff");
  res.header("X-Frame-Options", "DENY");
  res.header("Referrer-Policy", "strict-origin-when-cross-origin");
  res.header("X-DNS-Prefetch-Control", "off");
  res.header("Cross-Origin-Opener-Policy", "same-origin");
  res.header("Origin-Agent-Cluster", "?1");
  res.header(
    "Permissions-Policy",
    "camera=(self), geolocation=(self), microphone=(), payment=(self), usb=()"
  );

  // Camera and geolocation stay enabled for self: the field app captures store photos and
  // tags them with GPS coordinates.

  if (isProduction) {
    res.header("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  }

  // `unsafe-inline` for styles is required by Tailwind's injected styles and the inline
  // style attributes React renders. Scripts get no such exemption in production.
  //
  // Two carve-outs exist for the Vite dev server, which injects an inline preamble script
  // and runs HMR over a websocket. Without them `npm run dev` renders a blank page with
  // "@vitejs/plugin-react can't detect preamble".
  //
  // Gated on development *specifically*, not on "anything that isn't production": test,
  // staging and any other environment get the strict policy, so the relaxed one can only
  // ever apply on a developer's own machine.
  const isDevelopment = config.nodeEnv === "development";

  const scriptSrc = isDevelopment
    ? "script-src 'self' 'unsafe-inline'"
    : "script-src 'self'";
  const connectSrc = isDevelopment
    ? "connect-src 'self' ws: wss: http://localhost:* http://127.0.0.1:*"
    : "connect-src 'self'";

  const csp = [
    "default-src 'self'",
    scriptSrc,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data:",
    connectSrc,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'"
  ];

  if (isProduction) csp.push("upgrade-insecure-requests");

  res.header("Content-Security-Policy", csp.join("; "));

  // The API must never be cached by a shared proxy — responses are per-user.
  if (_req.path.startsWith("/api/")) {
    res.header("Cache-Control", "no-store");
  }

  next();
}

/**
 * Removes the Express advertisement. Not security by itself, but there is no reason to
 * publish the stack and version to a scanner.
 */
export function hideFingerprint(_req: Request, res: Response, next: NextFunction) {
  res.removeHeader("X-Powered-By");
  next();
}
