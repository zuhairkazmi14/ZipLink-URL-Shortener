import { Analytics } from "../../domain/entities/Analytics";

export interface AnalyticsRepository {
  create(analytics: Analytics): Promise<Analytics>;
  createBatch(analytics: Analytics[]): Promise<void>;
  findByUrlId(urlId: string, limit?: number): Promise<Analytics[]>;
  getStatsByUrlId(urlId: string): Promise<{
    totalClicks: number;
    clicksByDate: Array<{ date: string; clicks: number }>;
    clicksByDevice: Array<{ device: string; clicks: number }>;
    clicksByCountry: Array<{ country: string; clicks: number }>;
  }>;
  getUserAggregatedStats(userId: string): Promise<{
    totalClicks: number;
    clicksByDate: Array<{ date: string; clicks: number }>;
    clicksByDevice: Array<{ device: string; clicks: number }>;
    clicksByCountry: Array<{ country: string; clicks: number }>;
    topUrls: Array<{ shortCode: string; originalUrl: string; clicks: number }>;
  }>;
}
