import { URLRepository } from "../interfaces/URLRepository";
import { CacheService } from "../interfaces/CacheService";
import { ShortCodeGenerator } from "../interfaces/ShortCodeGenerator";
import { URL } from "../../domain/entities/URL";

export interface CreateShortUrlDTO {
  originalUrl: string;
  customAlias?: string;
  expiresAt?: string;
  userId?: string;
}

export class CreateShortUrl {
  constructor(
    private urlRepository: URLRepository,
    private cacheService: CacheService,
    private shortCodeGenerator: ShortCodeGenerator
  ) {}

  async execute(dto: CreateShortUrlDTO): Promise<URL> {
    let shortCode = dto.customAlias;

    if (shortCode) {
      shortCode = shortCode.trim();
      if (!/^[a-zA-Z0-9-_]+$/.test(shortCode)) {
        throw new Error("Custom alias can only contain alphanumeric characters, hyphens, and underscores");
      }

      const existing = await this.urlRepository.findByShortCode(shortCode);
      if (existing) {
        throw new Error("Custom alias is already taken");
      }
    } else {
      let attempts = 0;
      const maxAttempts = 5;
      while (attempts < maxAttempts) {
        const generated = this.shortCodeGenerator.generate();
        const existing = await this.urlRepository.findByShortCode(generated);
        if (!existing) {
          shortCode = generated;
          break;
        }
        attempts++;
      }
      if (!shortCode) {
        throw new Error("Failed to generate a unique short code, please try again");
      }
    }

    const expirationDate = dto.expiresAt ? new Date(dto.expiresAt) : undefined;
    if (expirationDate && expirationDate <= new Date()) {
      throw new Error("Expiration date must be in the future");
    }

    const urlEntity = new URL(shortCode, dto.originalUrl, dto.userId, expirationDate);
    const savedUrl = await this.urlRepository.create(urlEntity);

    // Cache the short code mapping in Redis
    const cacheKey = `url:${savedUrl.shortCode}`;
    const cacheValue = JSON.stringify({ originalUrl: savedUrl.originalUrl, urlId: savedUrl.id });
    if (savedUrl.expirationDate) {
      const ttlSeconds = Math.max(
        1,
        Math.floor((savedUrl.expirationDate.getTime() - Date.now()) / 1000)
      );
      await this.cacheService.set(cacheKey, cacheValue, ttlSeconds);
    } else {
      // Default cache expiration (e.g. 7 days)
      const defaultTtlSeconds = 60 * 60 * 24 * 7;
      await this.cacheService.set(cacheKey, cacheValue, defaultTtlSeconds);
    }

    return savedUrl;
  }
}
