import { Request, Response, NextFunction } from "express";
import { CacheService } from "../../application/interfaces/CacheService";

export class RateLimitMiddleware {
  constructor(private cacheService: CacheService) {}

  getMiddleware(limit: number, windowSeconds: number, routeName: string) {
    return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      const ip = req.ip || req.socket.remoteAddress || "unknown-ip";
      const key = `ratelimit:${routeName}:${ip}`;

      try {
        const currentCount = await this.cacheService.incr(key);

        if (currentCount === 1) {
          await this.cacheService.expire(key, windowSeconds);
        }

        res.setHeader("X-RateLimit-Limit", limit);
        res.setHeader("X-RateLimit-Remaining", Math.max(0, limit - currentCount));

        if (currentCount > limit) {
          res.status(429).json({
            error: "Too many requests, please try again later."
          });
          return;
        }

        next();
      } catch (err) {
        console.error("Rate limiter Redis error:", err);
        // Fail-open strategy to prevent Redis failures from blocking users in production
        next();
      }
    };
  }
}
