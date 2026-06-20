import { Response, NextFunction } from "express";
import { TokenService } from "../../application/interfaces/TokenService";
import { AuthenticatedRequest } from "./AuthMiddleware";

export class OptionalAuthMiddleware {
  constructor(private tokenService: TokenService) {}

  getMiddleware() {
    return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        next();
        return;
      }

      const token = authHeader.split(" ")[1];
      const payload = this.tokenService.verifyAccessToken(token);

      if (!payload) {
        res.status(401).json({ error: "Access token is invalid or expired" });
        return;
      }

      req.user = payload;
      next();
    };
  }
}
