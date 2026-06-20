export interface TokenService {
  generateAccessToken(payload: { userId: string; email: string }): string;
  generateRefreshToken(payload: { userId: string; email: string }): string;
  verifyAccessToken(token: string): { userId: string; email: string } | null;
  verifyRefreshToken(token: string): { userId: string; email: string } | null;
}
