export interface CacheService {
  get(key: string): Promise<string | null>;
  set(key: string, value: string, ttlSeconds?: number): Promise<void>;
  del(key: string): Promise<void>;
  incr(key: string): Promise<number>;
  expire(key: string, seconds: number): Promise<boolean>;
  lPush(key: string, value: string): Promise<number>;
  rPop(key: string): Promise<string | null>;
}
