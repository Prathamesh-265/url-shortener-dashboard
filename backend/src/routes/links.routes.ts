import { Router } from "express";
import {
  createLinkHandler,
  listLinksHandler,
  getLinkHandler,
  updateLinkHandler,
  deleteLinkHandler,
} from "../controllers/links.controller";
import { getLinkAnalyticsHandler } from "../controllers/analytics.controller";
import { validate } from "../middleware/validate";
import { createLinkSchema, updateLinkSchema, listLinksQuerySchema } from "../validators/link.validator";
import { requireAuth } from "../middleware/auth";

const router = Router();

router.use(requireAuth);

router.post("/", validate(createLinkSchema), createLinkHandler);
router.get("/", validate(listLinksQuerySchema), listLinksHandler);
router.get("/:id", getLinkHandler);
router.patch("/:id", validate(updateLinkSchema), updateLinkHandler);
router.delete("/:id", deleteLinkHandler);
router.get("/:id/analytics", getLinkAnalyticsHandler);

export default router;
