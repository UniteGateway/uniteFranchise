import { Request, Response, NextFunction } from "express";
import crypto from "node:crypto";
import { config } from "../config/index.js";

export interface RequestWithId extends Request {
  requestId?: string;
  startedAt?: number;
}

/**
 * Tags every request with an id and logs one structured line when it completes.
 *
 * The id goes back to the client in the `X-Request-Id` header and, on a 5xx, inside the
 * error body — so a user can quote it and it maps to exactly one server log line. If the
 * caller already supplied one (from a load balancer or an upstream service), it is reused
 * so a trace survives the hop.
 */
export function requestContext(req: RequestWithId, res: Response, next: NextFunction) {
  const inbound = req.headers["x-request-id"];
  const supplied = Array.isArray(inbound) ? inbound[0] : inbound;

  // A client-supplied id is echoed but sanitised: it lands in logs and headers, so it must
  // not be able to inject newlines or unbounded text.
  req.requestId =
    supplied && /^[\w-]{1,64}$/.test(supplied) ? supplied : crypto.randomUUID();
  req.startedAt = Date.now();

  res.header("X-Request-Id", req.requestId);

  res.on("finish", () => {
    // Health checks are polled constantly by orchestrators; logging them buries everything.
    if (req.path === "/api/health" || req.path === "/api/ready") return;

    // Only API traffic is logged. Static asset requests are the dev server's business.
    if (!req.path.startsWith("/api/")) return;

    const durationMs = Date.now() - (req.startedAt ?? Date.now());

    const line = {
      level: res.statusCode >= 500 ? "error" : res.statusCode >= 400 ? "warn" : "info",
      requestId: req.requestId,
      method: req.method,
      path: req.route?.path ? req.baseUrl + req.route.path : req.path,
      status: res.statusCode,
      durationMs,
      ip: config.nodeEnv === "production" ? undefined : req.ip
    };

    // One JSON object per line, which is what log aggregators expect.
    console.log(JSON.stringify(line));
  });

  next();
}
