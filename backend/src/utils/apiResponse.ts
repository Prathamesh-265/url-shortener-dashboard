import { Response } from "express";

interface Meta {
  page?: number;
  limit?: number;
  total?: number;
  totalPages?: number;
}

export function sendSuccess<T>(
  res: Response,
  data: T,
  statusCode = 200,
  meta?: Meta
) {
  return res.status(statusCode).json({
    success: true,
    data,
    error: null,
    meta: meta ?? null,
  });
}

export function sendError(
  res: Response,
  message: string,
  statusCode = 500,
  details?: unknown
) {
  return res.status(statusCode).json({
    success: false,
    data: null,
    error: { message, details: details ?? null },
    meta: null,
  });
}
