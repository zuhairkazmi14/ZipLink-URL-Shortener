import { Request, Response } from "express";
import { z } from "zod";
import { CreateShortUrl } from "../../application/use-cases/CreateShortUrl";
import { RedirectUrl } from "../../application/use-cases/RedirectUrl";
import { GetAnalytics } from "../../application/use-cases/GetAnalytics";
import { GetUserUrls } from "../../application/use-cases/GetUserUrls";
import { DeleteURL } from "../../application/use-cases/DeleteURL";
import { AuthenticatedRequest } from "../middleware/AuthMiddleware";

const createUrlSchema = z.object({
  url: z.string().url("Invalid original URL format"),
  customAlias: z.string().optional(),
  expiresAt: z.string().optional()
});

export class URLController {
  constructor(
    private createShortUrlUseCase: CreateShortUrl,
    private redirectUrlUseCase: RedirectUrl,
    private getAnalyticsUseCase: GetAnalytics,
    private getUserUrlsUseCase: GetUserUrls,
    private deleteUrlUseCase: DeleteURL
  ) {}

  async create(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const parsedInput = createUrlSchema.parse(req.body);
      const url = await this.createShortUrlUseCase.execute({
        originalUrl: parsedInput.url,
        customAlias: parsedInput.customAlias,
        expiresAt: parsedInput.expiresAt,
        userId: req.user?.userId
      });

      const appUrl = process.env.APP_URL || "http://localhost:3000";
      res.status(201).json({
        id: url.id,
        shortUrl: `${appUrl}/${url.shortCode}`,
        originalUrl: url.originalUrl,
        shortCode: url.shortCode,
        expiresAt: url.expirationDate,
        createdAt: url.createdAt
      });
    } catch (err: any) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ error: err.errors[0].message });
        return;
      }
      res.status(400).json({ error: err.message || "Shortening failed" });
    }
  }

  async redirect(req: Request, res: Response): Promise<void> {
    try {
      const { shortCode } = req.params;
      const ipAddress = (req.headers["x-forwarded-for"] as string) || req.ip || "Unknown";
      const userAgent = req.headers["user-agent"] || "";

      // Device parsing
      let device = "Desktop";
      if (/mobile/i.test(userAgent)) {
        device = "Mobile";
      } else if (/ipad|tablet/i.test(userAgent)) {
        device = "Tablet";
      }

      // Geolocation country header resolution (Cloudflare header native)
      const country = (req.headers["cf-ipcountry"] as string) || "Unknown";

      const originalUrl = await this.redirectUrlUseCase.execute({
        shortCode,
        ipAddress,
        device,
        country
      });

      // Use HTTP 302 redirect (Found) for SEO link equity mapping
      res.redirect(302, originalUrl);
    } catch (err: any) {
      res.status(404).send(`
        <html>
          <head><title>URL Not Found</title></head>
          <body style="font-family: sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; margin: 0; background: #0A0A0A; color: #FFFFFF;">
            <h1>Link Not Found</h1>
            <p>${err.message || "The short code is invalid or has expired."}</p>
            <a href="/" style="color: #6366F1; text-decoration: none; font-weight: 500;">Back to App</a>
          </body>
        </html>
      `);
    }
  }

  async list(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user?.userId) {
        res.status(401).json({ error: "Unauthorized" });
        return;
      }
      const urls = await this.getUserUrlsUseCase.execute(req.user.userId);
      const appUrl = process.env.APP_URL || "http://localhost:3000";

      const mapped = urls.map((u) => ({
        id: u.id,
        shortUrl: `${appUrl}/${u.shortCode}`,
        originalUrl: u.originalUrl,
        shortCode: u.shortCode,
        expiresAt: u.expirationDate,
        createdAt: u.createdAt
      }));

      res.status(200).json(mapped);
    } catch (err: any) {
      res.status(500).json({ error: err.message || "Failed to list URLs" });
    }
  }

  async getAnalytics(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user?.userId) {
        res.status(401).json({ error: "Unauthorized" });
        return;
      }
      const shortCode = req.query.shortCode as string | undefined;
      const stats = await this.getAnalyticsUseCase.execute({
        userId: req.user.userId,
        shortCode
      });

      res.status(200).json(stats);
    } catch (err: any) {
      res.status(400).json({ error: err.message || "Failed to load analytics" });
    }
  }

  async delete(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user?.userId) {
        res.status(401).json({ error: "Unauthorized" });
        return;
      }
      const { id } = req.params;
      await this.deleteUrlUseCase.execute({
        id,
        userId: req.user.userId
      });

      res.status(200).json({ message: "URL deleted successfully" });
    } catch (err: any) {
      res.status(400).json({ error: err.message || "Failed to delete URL" });
    }
  }
}
