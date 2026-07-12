import { Request, Response, NextFunction } from "express";

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  console.error("Error:", err.message);

  if (err.message.includes("Only CSV files")) {
    res.status(400).json({ error: err.message });
    return;
  }

  if (err.message.includes("File too large")) {
    res.status(400).json({ error: "File size exceeds 5MB limit" });
    return;
  }

  res.status(500).json({
    error: "Internal server error",
    message: process.env.NODE_ENV === "development" ? err.message : undefined,
  });
}
