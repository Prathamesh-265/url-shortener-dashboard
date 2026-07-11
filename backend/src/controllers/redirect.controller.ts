import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import * as redirectService from "../services/redirect.service";

export const redirectHandler = asyncHandler(async (req: Request, res: Response) => {
  const shortCode = req.params.shortCode;
  const ip = (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() || req.ip || "";

  const originalUrl = await redirectService.resolveRedirect({
    shortCode,
    userAgent: req.headers["user-agent"],
    ip,
    referrer: req.headers["referer"] as string | undefined,
  });

  res.redirect(302, originalUrl);
});
