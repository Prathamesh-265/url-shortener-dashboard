import express from "express";
import cors from "cors";
import helmet from "helmet";
import pinoHttp from "pino-http";
import { env } from "./config/env";
import { logger } from "./config/logger";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler";
import { apiLimiter } from "./middleware/rateLimiter";

import authRoutes from "./routes/auth.routes";
import linksRoutes from "./routes/links.routes";
import dashboardRoutes from "./routes/dashboard.routes";
import redirectRoutes from "./routes/redirect.routes";

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: env.corsOrigin, credentials: true }));
  app.use(express.json({ limit: "1mb" }));
  app.use(pinoHttp({ logger }));

  app.get("/health", (_req, res) => res.json({ status: "ok" }));

  // Public redirect endpoint lives outside /api and is rate limited separately.
  app.use("/r", redirectRoutes);

  app.use("/api", apiLimiter);
  app.use("/api/auth", authRoutes);
  app.use("/api/links", linksRoutes);
  app.use("/api/dashboard", dashboardRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
