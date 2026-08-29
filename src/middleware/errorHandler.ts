import { Request, Response, NextFunction } from "express";
import { config } from "../config/index.js";

interface AppError extends Error {
  statusCode?: number;
  status?: number;
  code?: string;
  details?: unknown;
}

interface RequestWithId extends Request {
  requestId?: string;
}

/**
 * Terminal error handler.
 *
 * The rule that matters: a 5xx never returns its message to the client in production. An
 * unhandled Postgres or driver error can carry table names, column names, constraint
 * definitions and fragments of the failing statement; returning that verbatim — which the
 * previous handler did — hands an attacker a free schema dump. Deliberate 4xx errors are
 * ours and are safe to return, because we wrote their text.
 */
export function errorHandler(
  err: AppError,
  req: Request,
  res: Response,
  _next: NextFunction
) {
  const requestId = (req as RequestWithId).requestId;
  const statusCode = err.statusCode ?? err.status ?? 500;
  const isServerError = statusCode >= 500;

  // Always log the full error server-side, with the id the client was given, so a user
  // report ("I got error 4f2a…") can be traced to the exact stack.
  const logLine = {
    requestId,
    method: req.method,
    path: req.originalUrl,
    statusCode,
    code: err.code,
    message: err.message
  };

  if (isServerError) {
    console.error("[error]", JSON.stringify(logLine), "\n", err.stack ?? err);
  } else {
    console.warn("[warn]", JSON.stringify(logLine));
  }

  if (res.headersSent) return;

  const exposeDetail = !isServerError || config.nodeEnv !== "production";

  res.status(statusCode).json({
    success: false,
    error: {
      code: err.code ?? (isServerError ? "INTERNAL_ERROR" : "REQUEST_ERROR"),
      message: exposeDetail
        ? err.message
        : "Something went wrong on our end. Quote the reference below if you contact support.",
      details: exposeDetail ? (err.details ?? null) : null,
      requestId: requestId ?? null
    }
  });
}

/** 404 for unmatched /api paths, so they don't fall through to the SPA's index.html. */
export function apiNotFound(req: Request, res: Response) {
  // originalUrl, not path: this runs inside a router mounted at /api, so req.path would
  // report "/nonexistent" and the message would omit the prefix the caller actually used.
  const target = req.originalUrl.split("?")[0];

  res.status(404).json({
    success: false,
    error: {
      code: "NOT_FOUND",
      message: `No API route matches ${req.method} ${target}`
    }
  });
}
