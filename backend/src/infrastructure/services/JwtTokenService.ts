import jwt from "jsonwebtoken";
import { TokenService } from "../../application/interfaces/TokenService";

export class JwtTokenService implements TokenService {
  private readonly accessTokenSecret: string;
  private readonly refreshTokenSecret: string;

  constructor() {
    this.accessTokenSecret = process.env.JWT_SECRET || "default_access_secret_123_change_me";
    this.refreshTokenSecret = process.env.JWT_REFRESH_SECRET || "default_refresh_secret_456_change_me";
  }

  generateAccessToken(payload: { userId: string; email: string }): string {
    return jwt.sign(payload, this.accessTokenSecret, { expiresIn: "15m" });
  }

  generateRefreshToken(payload: { userId: string; email: string }): string {
    return jwt.sign(payload, this.refreshTokenSecret, { expiresIn: "7d" });
  }

  verifyAccessToken(token: string): { userId: string; email: string } | null {
    try {
      return jwt.verify(token, this.accessTokenSecret) as { userId: string; email: string };
    } catch {
      return null;
    }
  }

  verifyRefreshToken(token: string): { userId: string; email: string } | null {
    try {
      return jwt.verify(token, this.refreshTokenSecret) as { userId: string; email: string };
    } catch {
      return null;
    }
  }
}
```,Description:
