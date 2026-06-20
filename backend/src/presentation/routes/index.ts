import { Router } from "express";
import { AuthController } from "../controllers/AuthController";
import { URLController } from "../controllers/URLController";
import { AuthMiddleware } from "../middleware/AuthMiddleware";
import { OptionalAuthMiddleware } from "../middleware/OptionalAuthMiddleware";
import { RateLimitMiddleware } from "../middleware/RateLimitMiddleware";
import { getAuthRoutes } from "./authRoutes";
import { getUrlRoutes } from "./urlRoutes";

export function getAppRoutes(
  authController: AuthController,
  urlController: URLController,
  authMiddleware: AuthMiddleware,
  optionalAuthMiddleware: OptionalAuthMiddleware,
  rateLimitMiddleware: RateLimitMiddleware
): Router {
  const router = Router();

  // Redirect rate limit: 200 redirections per minute per IP
  const redirectRateLimit = rateLimitMiddleware.getMiddleware(200, 60, "redirect");

  // Health check endpoint for container environments
  router.get("/health", (req, res) => {
    res.status(200).json({ status: "healthy", timestamp: new Date() });
  });

  // Auth routes
  router.use("/api/v1/auth", getAuthRoutes(authController));

  // URL routes
  router.use(
    "/api/v1/urls",
    getUrlRoutes(urlController, authMiddleware, optionalAuthMiddleware, rateLimitMiddleware)
  );

  // Redirection endpoint
  router.get("/:shortCode", redirectRateLimit, (req, res) => urlController.redirect(req, res));

  return router;
}
export default getAppRoutes;
