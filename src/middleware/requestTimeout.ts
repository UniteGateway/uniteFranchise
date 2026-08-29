import { Request, Response, NextFunction } from "express";

const DEFAULT_MS = 60_000;

/**
 * Caps how long an API handler may run. Without this, a stuck PostgREST call
 * (or a client that never reads the body) holds the Express worker indefinitely.
 */
export function requestTimeout(ms = DEFAULT_MS) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.path.startsWith("/api")) return next();

    const timer = setTimeout(() => {
      if (res.headersSent) return;
      res.status(504).json({
        success: false,
        error: { code: "TIMEOUT", message: "Request timed out" }
      });
    }, ms);

    const clear = () => clearTimeout(timer);
    res.on("finish", clear);
    res.on("close", clear);
    next();
  };
}
