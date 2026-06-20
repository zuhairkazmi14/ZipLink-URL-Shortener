import { AnalyticsRepository } from "../../../application/interfaces/AnalyticsRepository";
import { Analytics } from "../../../domain/entities/Analytics";
import { db } from "../connection";

export class KnexAnalyticsRepository implements AnalyticsRepository {
  private mapRowToEntity(row: any): Analytics {
    return new Analytics(
      row.url_id,
      row.ip_address,
      row.country,
      row.device,
      row.id,
      new Date(row.timestamp)
    );
  }

  async create(analytics: Analytics): Promise<Analytics> {
    const [row] = await db("analytics")
      .insert({
        url_id: analytics.urlId,
        ip_address: analytics.ipAddress,
        country: analytics.country,
        device: analytics.device,
        timestamp: analytics.timestamp
      })
      .returning(["id", "url_id", "ip_address", "country", "device", "timestamp"]);

    return this.mapRowToEntity(row);
  }

  async createBatch(analyticsList: Analytics[]): Promise<void> {
    if (analyticsList.length === 0) return;
    const rows = analyticsList.map((a) => ({
      url_id: a.urlId,
      ip_address: a.ipAddress,
      country: a.country,
      device: a.device,
      timestamp: a.timestamp
    }));
    await db("analytics").insert(rows);
  }

  async findByUrlId(urlId: string, limit: number = 100): Promise<Analytics[]> {
    const rows = await db("analytics")
      .where({ url_id: urlId })
      .orderBy("timestamp", "desc")
      .limit(limit);
    return rows.map((row) => this.mapRowToEntity(row));
  }

  async getStatsByUrlId(urlId: string) {
    const totalClicksResult = await db("analytics").where({ url_id: urlId }).count("id as count").first();
    const totalClicks = parseInt((totalClicksResult?.count as string) || "0", 10);

    const clicksByDate = await db("analytics")
      .select(db.raw("DATE(timestamp) as date"))
      .count("id as clicks")
      .where({ url_id: urlId })
      .groupByRaw("DATE(timestamp)")
      .orderBy("date", "asc");

    const clicksByDevice = await db("analytics")
      .select("device")
      .count("id as clicks")
      .where({ url_id: urlId })
      .groupBy("device")
      .orderBy("clicks", "desc");

    const clicksByCountry = await db("analytics")
      .select("country")
      .count("id as clicks")
      .where({ url_id: urlId })
      .groupBy("country")
      .orderBy("clicks", "desc");

    return {
      totalClicks,
      clicksByDate: clicksByDate.map((c: any) => ({
        date: new Date(c.date).toISOString().split("T")[0],
        clicks: parseInt(c.clicks, 10)
      })),
      clicksByDevice: clicksByDevice.map((c: any) => ({
        device: c.device,
        clicks: parseInt(c.clicks, 10)
      })),
      clicksByCountry: clicksByCountry.map((c: any) => ({
        country: c.country,
        clicks: parseInt(c.clicks, 10)
      }))
    };
  }

  async getUserAggregatedStats(userId: string) {
    // User total clicks
    const totalClicksResult = await db("analytics")
      .join("urls", "analytics.url_id", "urls.id")
      .where("urls.user_id", userId)
      .count("analytics.id as count")
      .first();
    const totalClicks = parseInt((totalClicksResult?.count as string) || "0", 10);

    // Clicks by date
    const clicksByDate = await db("analytics")
      .join("urls", "analytics.url_id", "urls.id")
      .select(db.raw("DATE(analytics.timestamp) as date"))
      .count("analytics.id as clicks")
      .where("urls.user_id", userId)
      .groupByRaw("DATE(analytics.timestamp)")
      .orderBy("date", "asc");

    // Clicks by device
    const clicksByDevice = await db("analytics")
      .join("urls", "analytics.url_id", "urls.id")
      .select("analytics.device")
      .count("analytics.id as clicks")
      .where("urls.user_id", userId)
      .groupBy("analytics.device")
      .orderBy("clicks", "desc");

    // Clicks by country
    const clicksByCountry = await db("analytics")
      .join("urls", "analytics.url_id", "urls.id")
      .select("analytics.country")
      .count("analytics.id as clicks")
      .where("urls.user_id", userId)
      .groupBy("analytics.country")
      .orderBy("clicks", "desc");

    // Top URLs
    const topUrls = await db("urls")
      .leftJoin("analytics", "urls.id", "analytics.url_id")
      .select("urls.short_code", "urls.original_url")
      .count("analytics.id as clicks")
      .where("urls.user_id", userId)
      .groupBy("urls.id", "urls.short_code", "urls.original_url")
      .orderBy("clicks", "desc")
      .limit(5);

    return {
      totalClicks,
      clicksByDate: clicksByDate.map((c: any) => ({
        date: new Date(c.date).toISOString().split("T")[0],
        clicks: parseInt(c.clicks, 10)
      })),
      clicksByDevice: clicksByDevice.map((c: any) => ({
        device: c.device,
        clicks: parseInt(c.clicks, 10)
      })),
      clicksByCountry: clicksByCountry.map((c: any) => ({
        country: c.country,
        clicks: parseInt(c.clicks, 10)
      })),
      topUrls: topUrls.map((u: any) => ({
        shortCode: u.short_code,
        originalUrl: u.original_url,
        clicks: parseInt(u.clicks, 10)
      }))
    };
  }
}
