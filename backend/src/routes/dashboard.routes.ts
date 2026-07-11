import { Router } from "express";
import { getDashboardStatsHandler } from "../controllers/analytics.controller";
import { requireAuth } from "../middleware/auth";

const router = Router();

router.get("/stats", requireAuth, getDashboardStatsHandler);

export default router;
