import express from "express";
import helmet from "helmet";
import cors from "cors";
import client from "prom-client";
import { config } from "dotenv";
import * as path from "path";

// Load Environment Configuration
config({ path: path.join(__dirname, "../../../.env") });

import { db } from "../infrastructure/database/connection";
import { RedisCacheService } from "../infrastructure/cache/RedisCacheService";
import { KnexUserRepository } from "../infrastructure/database/repositories/KnexUserRepository";
import { KnexURLRepository } from "../infrastructure/database/repositories/KnexURLRepository";
import { KnexAnalyticsRepository } from "../infrastructure/database/repositories/KnexAnalyticsRepository";
import { BcryptPasswordService } from "../infrastructure/services/BcryptPasswordService";
import { JwtTokenService } from "../infrastructure/services/JwtTokenService";
import { Base62ShortCodeGenerator } from "../infrastructure/services/Base62ShortCodeGenerator";
import { AnalyticsWorker } from "../infrastructure/workers/AnalyticsWorker";

import { RegisterUser } from "../application/use-cases/RegisterUser";
import { LoginUser } from "../application/use-cases/LoginUser";
import { CreateShortUrl } from "../application/use-cases/CreateShortUrl";
import { RedirectUrl } from "../application/use-cases/RedirectUrl";
import { GetAnalytics } from "../application/use-cases/GetAnalytics";
import { GetUserUrls } from "../application/use-cases/GetUserUrls";
import { DeleteURL } from "../application/use-cases/DeleteURL";

import { AuthController } from "./controllers/AuthController";
import { URLController } from "./controllers/URLController";
import { AuthMiddleware } from "./middleware/AuthMiddleware";
import { OptionalAuthMiddleware } from "./middleware/OptionalAuthMiddleware";
import { RateLimitMiddleware } from "./middleware/RateLimitMiddleware";
import { getMetricsMiddleware } from "./middleware/MetricsMiddleware";
import { getAppRoutes } from "./routes";
import { logger } from "../infrastructure/logging/Logger";

const app = express();
const port = process.env.PORT || 5000;

// Dependency Injection Setup
const cacheService = new RedisCacheService();

const userRepository = new KnexUserRepository();
const urlRepository = new KnexURLRepository();
const analyticsRepository = new KnexAnalyticsRepository();

const passwordService = new BcryptPasswordService();
const tokenService = new JwtTokenService();
const shortCodeGenerator = new Base62ShortCodeGenerator();

const analyticsWorker = new AnalyticsWorker(cacheService, analyticsRepository);

const registerUser = new RegisterUser(userRepository, passwordService);
const loginUser = new LoginUser(userRepository, passwordService, tokenService);
const createShortUrl = new CreateShortUrl(urlRepository, cacheService, shortCodeGenerator);
const redirectUrl = new RedirectUrl(urlRepository, cacheService);
const getAnalytics = new GetAnalytics(urlRepository, analyticsRepository);
const getUserUrls = new GetUserUrls(urlRepository);
const deleteUrl = new DeleteURL(urlRepository, cacheService);

const authController = new AuthController(registerUser, loginUser, tokenService);
const urlController = new URLController(
  createShortUrl,
  redirectUrl,
  getAnalytics,
  getUserUrls,
  deleteUrl
);

const authMiddleware = new AuthMiddleware(tokenService);
const optionalAuthMiddleware = new OptionalAuthMiddleware(tokenService);
const rateLimitMiddleware = new RateLimitMiddleware(cacheService);

// Security & Parsing Middleware
app.use(helmet());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:3000",
    credentials: true
  })
);
app.use(express.json());

// Standard lightweight Cookie Parsing Middleware
app.use((req: any, res, next) => {
  req.cookies = {};
  const cookieHeader = req.headers.cookie;
  if (cookieHeader) {
    cookieHeader.split(";").forEach((cookie: string) => {
      const parts = cookie.split("=");
      req.cookies[parts[0].trim()] = parts.slice(1).join("=").trim();
    });
  }
  next();
});

// Telemetry & Metrics Interceptor
app.use(getMetricsMiddleware());

// Prometheus Metrics Scraping Endpoint
app.get("/metrics", async (req, res) => {
  try {
    res.setHeader("Content-Type", client.register.contentType);
    res.send(await client.register.metrics());
  } catch (err: any) {
    res.status(500).end(err);
  }
});

// Attach Routes
app.use(getAppRoutes(
  authController,
  urlController,
  authMiddleware,
  optionalAuthMiddleware,
  rateLimitMiddleware
));

// Global Error Handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  logger.error("Unhandled error:", err);
  res.status(500).json({ error: "Internal Server Error" });
});

// Server Lifecyle Startup
async function startServer() {
  try {
    // Await Redis client connection initialization
    await cacheService.connect();
    logger.info("Connected to Redis Cache Provider.");

    // Run database migrations to keep schema up-to-date
    logger.info("Running database migrations...");
    await db.migrate.latest({
      directory: path.join(__dirname, "../infrastructure/database/migrations")
    });
    logger.info("Database migrations successfully ran.");

    // Start Analytics batch ingestion worker
    analyticsWorker.start();

    const server = app.listen(port, () => {
      logger.info(`Server successfully started on port ${port} in ${app.get("env")} mode`);
    });

    // Graceful Shutdown Handler
    const shutdown = async (signal: string) => {
      logger.info(`Received ${signal}. Starting graceful shutdown...`);
      analyticsWorker.stop();
      server.close(() => {
        logger.info("HTTP Server closed.");
      });

      try {
        await db.destroy();
        logger.info("Database connection closed.");
        process.exit(0);
      } catch (err) {
        logger.error("Error during database shutdown:", err);
        process.exit(1);
      }
    };

    process.on("SIGTERM", () => shutdown("SIGTERM"));
    process.on("SIGINT", () => shutdown("SIGINT"));
  } catch (err) {
    logger.error("Failed to start backend server application:", err);
    process.exit(1);
  }
}

startServer();
