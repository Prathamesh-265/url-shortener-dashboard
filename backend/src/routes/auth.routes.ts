import { Router } from "express";
import { loginHandler } from "../controllers/auth.controller";
import { validate } from "../middleware/validate";
import { loginSchema } from "../validators/auth.validator";
import { authLimiter } from "../middleware/rateLimiter";

const router = Router();

router.post("/login", authLimiter, validate(loginSchema), loginHandler);

export default router;
