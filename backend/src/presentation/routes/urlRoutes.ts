import { Router } from "express";
import { URLController } from "../controllers/URLController";
import { AuthMiddleware } from "../middleware/AuthMiddleware";
import { OptionalAuthMiddleware } from "../middleware/OptionalAuthMiddleware";
import { RateLimitMiddleware } from "../middleware/RateLimitMiddleware";

export function getUrlRoutes(
  urlController: URLController,
  authMiddleware: AuthMiddleware,
  optionalAuthMiddleware: OptionalAuthMiddleware,
  rateLimitMiddleware: RateLimitMiddleware
): Router {
  const router = Router();

  const auth = authMiddleware.getMiddleware();
  const optionalAuth = optionalAuthMiddleware.getMiddleware();
  // 30 URL shortening actions per minute per IP limit
  const shortenRateLimit = rateLimitMiddleware.getMiddleware(30, 60, "shorten");

  router.post("/", optionalAuth, shortenRateLimit, (req, res) => urlController.create(req, res));
  router.get("/", auth, (req, res) => urlController.list(req, res));
  router.get("/analytics", auth, (req, res) => urlController.getAnalytics(req, res));
  router.delete("/:id", auth, (req, res) => urlController.delete(req, res));

  return router;
}
