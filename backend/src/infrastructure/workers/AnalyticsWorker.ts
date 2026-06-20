import { CacheService } from "../../application/interfaces/CacheService";
import { AnalyticsRepository } from "../../application/interfaces/AnalyticsRepository";
import { Analytics } from "../../domain/entities/Analytics";

export class AnalyticsWorker {
  private batchSize = 100;
  private flushIntervalMs = 5000;
  private timer: NodeJS.Timeout | null = null;
  private queueKey = "analytics:queue";
  private running = false;
  private batch: Analytics[] = [];

  constructor(
    private cacheService: CacheService,
    private analyticsRepository: AnalyticsRepository
  ) {}

  start(): void {
    if (this.running) return;
    this.running = true;
    console.log("Analytics Worker Started");

    // Start polling loop
    this.processQueue();

    // Setup periodic database batch flusher
    this.timer = setInterval(() => this.flushBatch(), this.flushIntervalMs);
  }

  stop(): void {
    this.running = false;
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    console.log("Analytics Worker Stopped");
  }

  private async processQueue(): Promise<void> {
    while (this.running) {
      try {
        const payload = await this.cacheService.rPop(this.queueKey);
        if (payload) {
          const data = JSON.parse(payload);
          const analyticsEntity = new Analytics(
            data.urlId,
            data.ipAddress,
            data.country,
            data.device,
            undefined,
            data.timestamp ? new Date(data.timestamp) : undefined
          );

          this.batch.push(analyticsEntity);

          if (this.batch.length >= this.batchSize) {
            await this.flushBatch();
          }
        } else {
          // Sleep for 1 second if queue is empty to reduce empty loops
          await new Promise((resolve) => setTimeout(resolve, 1000));
        }
      } catch (err) {
        console.error("Analytics Worker processing error:", err);
        // Sleep on error to prevent cascading logs
        await new Promise((resolve) => setTimeout(resolve, 2000));
      }
    }
  }

  private async flushBatch(): Promise<void> {
    if (this.batch.length === 0) return;

    const toInsert = [...this.batch];
    this.batch = [];

    try {
      console.log(`Analytics Worker: Flushing batch of ${toInsert.length} clicks to database.`);
      await this.analyticsRepository.createBatch(toInsert);
    } catch (err) {
      console.error("Failed to flush analytics batch to database:", err);
      // Re-queue to avoid losing telemetry data on transient DB failures
      this.batch = [...toInsert, ...this.batch];
    }
  }
}
