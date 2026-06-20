import { URLRepository } from "../interfaces/URLRepository";
import { AnalyticsRepository } from "../interfaces/AnalyticsRepository";

export interface GetAnalyticsDTO {
  userId: string;
  shortCode?: string;
}

export class GetAnalytics {
  constructor(
    private urlRepository: URLRepository,
    private analyticsRepository: AnalyticsRepository
  ) {}

  async execute(dto: GetAnalyticsDTO) {
    if (dto.shortCode) {
      const url = await this.urlRepository.findByShortCode(dto.shortCode);
      if (!url) {
        throw new Error("Short URL not found");
      }

      if (url.userId !== dto.userId) {
        throw new Error("Unauthorized to access this URL's analytics");
      }

      if (!url.id) {
        throw new Error("URL model missing primary identifier");
      }

      const stats = await this.analyticsRepository.getStatsByUrlId(url.id);
      return {
        type: "single",
        shortCode: url.shortCode,
        originalUrl: url.originalUrl,
        createdAt: url.createdAt,
        expiresAt: url.expirationDate,
        ...stats
      };
    }

    const aggregatedStats = await this.analyticsRepository.getUserAggregatedStats(dto.userId);
    return {
      type: "aggregated",
      ...aggregatedStats
    };
  }
}
