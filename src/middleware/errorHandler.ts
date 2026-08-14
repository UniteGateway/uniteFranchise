import { Request, Response, NextFunction } from "express";

export function errorHandler(err: any, req: Request, res: Response, _next: NextFunction) {
  console.error("API Error caught by handler:", err);

  const statusCode = err.statusCode || err.status || 500;
  const message = err.message || "Internal server error occurred";
  const code = err.code || "INTERNAL_ERROR";

  res.status(statusCode).json({
    success: false,
    error: {
      code,
      message,
      details: err.details || null
    }
  });
}
