import { Request, Response } from "express";
import { z } from "zod";
import { RegisterUser } from "../../application/use-cases/RegisterUser";
import { LoginUser } from "../../application/use-cases/LoginUser";
import { TokenService } from "../../application/interfaces/TokenService";

const registerSchema = z.object({
  email: z.string().email("Invalid email format"),
  password: z.string().min(8, "Password must be at least 8 characters long")
});

const loginSchema = z.object({
  email: z.string().email("Invalid email format"),
  password: z.string().min(1, "Password is required")
});

export class AuthController {
  constructor(
    private registerUseCase: RegisterUser,
    private loginUseCase: LoginUser,
    private tokenService: TokenService
  ) {}

  async register(req: Request, res: Response): Promise<void> {
    try {
      const parsedInput = registerSchema.parse(req.body);
      const user = await this.registerUseCase.execute(parsedInput);

      res.status(201).json({
        message: "User registered successfully",
        user: {
          id: user.id,
          email: user.email
        }
      });
    } catch (err: any) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ error: err.errors[0].message });
        return;
      }
      res.status(400).json({ error: err.message || "Registration failed" });
    }
  }

  async login(req: Request, res: Response): Promise<void> {
    try {
      const parsedInput = loginSchema.parse(req.body);
      const result = await this.loginUseCase.execute(parsedInput);

      // Set HTTP-Only secure cookie for refresh token
      res.cookie("refreshToken", result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
      });

      res.status(200).json({
        accessToken: result.accessToken,
        user: result.user
      });
    } catch (err: any) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ error: err.errors[0].message });
        return;
      }
      res.status(401).json({ error: err.message || "Invalid credentials" });
    }
  }

  async refresh(req: Request, res: Response): Promise<void> {
    try {
      const token = req.cookies?.refreshToken || req.body?.refreshToken;
      if (!token) {
        res.status(401).json({ error: "Refresh token is missing" });
        return;
      }

      const payload = this.tokenService.verifyRefreshToken(token);
      if (!payload) {
        res.status(401).json({ error: "Refresh token is invalid or expired" });
        return;
      }

      const accessToken = this.tokenService.generateAccessToken({
        userId: payload.userId,
        email: payload.email
      });

      res.status(200).json({ accessToken });
    } catch (err: any) {
      res.status(401).json({ error: "Failed to refresh token" });
    }
  }

  async logout(req: Request, res: Response): Promise<void> {
    res.clearCookie("refreshToken");
    res.status(200).json({ message: "Logged out successfully" });
  }
}
