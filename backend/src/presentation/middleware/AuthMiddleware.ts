import { Request, Response, NextFunction } from "express";
import { TokenService } from "../../application/interfaces/TokenService";

export interface AuthenticatedRequest extends Request {
  user?: {
    userId: string;
    email: string;
  };
}

export class AuthMiddleware {
  constructor(private tokenService: TokenService) {}

  getMiddleware() {
    return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        res.status(401).json({ error: "Access token is missing or malformed" });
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
