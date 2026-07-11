import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { sendSuccess } from "../utils/apiResponse";
import * as analyticsService from "../services/analytics.service";
import * as linksService from "../services/links.service";

export const getLinkAnalyticsHandler = asyncHandler(async (req: Request, res: Response) => {
  const analytics = await analyticsService.getLinkAnalytics(req.params.id);
  sendSuccess(res, analytics);
});

export const getDashboardStatsHandler = asyncHandler(async (_req: Request, res: Response) => {
  const stats = await linksService.getDashboardStats();
  sendSuccess(res, stats);
});
