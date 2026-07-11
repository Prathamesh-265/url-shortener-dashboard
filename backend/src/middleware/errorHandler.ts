import { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { AppError } from "../utils/AppError";
import { sendError } from "../utils/apiResponse";
import { logger } from "../config/logger";

export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction
) {
  if (err instanceof ZodError) {
    return sendError(
      res,
      "Validation failed",
      400,
      err.issues.map((i) => ({ path: i.path.join("."), message: i.message }))
    );
  }

  if (err instanceof AppError) {
    if (!err.isOperational) {
      logger.error(err);
    }
    return sendError(res, err.message, err.statusCode, err.details);
  }

  logger.error(err);
  return sendError(res, "Internal server error", 500);
}

export function notFoundHandler(req: Request, res: Response) {
  return sendError(res, `Route ${req.method} ${req.path} not found`, 404);
}
