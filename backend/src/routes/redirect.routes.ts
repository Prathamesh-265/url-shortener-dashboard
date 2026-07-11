import { Router } from "express";
import { redirectHandler } from "../controllers/redirect.controller";
import { redirectLimiter } from "../middleware/rateLimiter";

const router = Router();

router.get("/:shortCode", redirectLimiter, redirectHandler);

export default router;
