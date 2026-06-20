import { createClient, RedisClientType } from "redis";
import { CacheService } from "../../application/interfaces/CacheService";

export class RedisCacheService implements CacheService {
  private client: RedisClientType;
  private isConnected = false;

  constructor() {
    const redisUrl = process.env.REDIS_URL || "redis://localhost:6379";
    this.client = createClient({ url: redisUrl });

    this.client.on("error", (err) => console.error("Redis Client Error:", err));
    this.client.on("connect", () => {
      this.isConnected = true;
      console.log("Redis Connected Successfully");
    });
  }

  async connect(): Promise<void> {
    if (!this.isConnected) {
      await this.client.connect();
    }
  }

  async get(key: string): Promise<string | null> {
    await this.connect();
    return this.client.get(key);
  }

  async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
    await this.connect();
    if (ttlSeconds) {
      await this.client.set(key, value, { EX: ttlSeconds });
    } else {
      await this.client.set(key, value);
    }
  }

  async del(key: string): Promise<void> {
    await this.connect();
    await this.client.del(key);
  }

  async incr(key: string): Promise<number> {
    await this.connect();
    return this.client.incr(key);
  }

  async expire(key: string, seconds: number): Promise<boolean> {
    await this.connect();
    return this.client.expire(key, seconds);
  }

  async lPush(key: string, value: string): Promise<number> {
    await this.connect();
    return this.client.lPush(key, value);
  }

  async rPop(key: string): Promise<string | null> {
    await this.connect();
    return this.client.rPop(key);
  }
}
