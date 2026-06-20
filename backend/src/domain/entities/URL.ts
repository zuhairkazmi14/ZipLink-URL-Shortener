export class URL {
  public readonly id?: string;
  public readonly shortCode: string;
  public readonly originalUrl: string;
  public readonly userId?: string;
  public readonly expirationDate?: Date;
  public readonly createdAt?: Date;

  constructor(
    shortCode: string,
    originalUrl: string,
    userId?: string,
    expirationDate?: Date,
    id?: string,
    createdAt?: Date
  ) {
    if (!shortCode || shortCode.trim().length === 0) {
      throw new Error("Short code is required");
    }
    if (!this.isValidUrl(originalUrl)) {
      throw new Error("Invalid original URL format");
    }

    this.shortCode = shortCode;
    this.originalUrl = originalUrl;
    this.userId = userId;
    this.expirationDate = expirationDate;
    this.id = id;
    this.createdAt = createdAt;
  }

  public isExpired(): boolean {
    if (!this.expirationDate) {
      return false;
    }
    return new Date() > this.expirationDate;
  }

  private isValidUrl(url: string): boolean {
    try {
      new global.URL(url);
      return url.startsWith("http://") || url.startsWith("https://");
    } catch {
      return false;
    }
  }
}
