import { URLRepository } from "../interfaces/URLRepository";
import { CacheService } from "../interfaces/CacheService";
import { cacheHitsTotal, cacheMissesTotal } from "../../presentation/middleware/MetricsMiddleware";

export interface RedirectUrlDTO {
  shortCode: string;
  ipAddress: string;
  device: string;
  country: string;
}

export class RedirectUrl {
  constructor(
    private urlRepository: URLRepository,
    private cacheService: CacheService
  ) {}

  async execute(dto: RedirectUrlDTO): Promise<string> {
    const cacheKey = `url:${dto.shortCode}`;
    const cached = await this.cacheService.get(cacheKey);

    if (cached) {
      try {
        const { originalUrl, urlId } = JSON.parse(cached);

        // Record Cache Hit
        cacheHitsTotal.inc();

        // Async log visit to Redis queue (do not await)
        this.enqueueVisit(urlId, dto.ipAddress, dto.device, dto.country);

        return originalUrl;
      } catch {
        // Fallback if cache formatting fails
        await this.cacheService.del(cacheKey);
      }
    }

    // Cache miss: query database
    cacheMissesTotal.inc();
    const url = await this.urlRepository.findByShortCode(dto.shortCode);
    if (!url) {
      throw new Error("Short URL not found");
    }

    if (url.isExpired()) {
      throw new Error("Short URL has expired");
    }

    if (!url.id) {
      throw new Error("URL model missing primary identifier");
    }

    // Cache write-through
    const cacheValue = JSON.stringify({ originalUrl: url.originalUrl, urlId: url.id });
    if (url.expirationDate) {
      const ttlSeconds = Math.max(
        1,
        Math.floor((url.expirationDate.getTime() - Date.now()) / 1000)
      );
      await this.cacheService.set(cacheKey, cacheValue, ttlSeconds);
    } else {
      const defaultTtlSeconds = 60 * 60 * 24 * 7;
      await this.cacheService.set(cacheKey, cacheValue, defaultTtlSeconds);
    }

    // Async log visit to Redis queue
    this.enqueueVisit(url.id, dto.ipAddress, dto.device, dto.country);

    return url.originalUrl;
  }

  private enqueueVisit(urlId: string, ipAddress: string, device: string, country: string): void {
    const visitPayload = JSON.stringify({
      urlId,
      ipAddress,
      device,
      country,
      timestamp: new Date().toISOString()
    });

    this.cacheService.lPush("analytics:queue", visitPayload).catch((err) => {
      console.error("Failed to enqueue redirect visit:", err);
    });
  }
}
