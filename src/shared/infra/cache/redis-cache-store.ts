import { Inject, Injectable, OnModuleDestroy } from '@nestjs/common';
import Redis from 'ioredis';
import { CacheStore } from './cache-store';

export const REDIS_CLIENT = Symbol('REDIS_CLIENT');

const versionKey = (namespace: string): string => `cache:version:${namespace}`;

@Injectable()
export class RedisCacheStore implements CacheStore, OnModuleDestroy {
  constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {}

  async get<T>(key: string): Promise<T | null> {
    const raw = await this.redis.get(key);
    return raw === null ? null : (JSON.parse(raw) as T);
  }

  async set(key: string, value: unknown, ttlSeconds: number): Promise<void> {
    await this.redis.set(key, JSON.stringify(value), 'EX', ttlSeconds);
  }

  async currentVersion(namespace: string): Promise<number> {
    const raw = await this.redis.get(versionKey(namespace));
    return raw === null ? 0 : Number(raw);
  }

  async invalidateNamespace(namespace: string): Promise<void> {
    await this.redis.incr(versionKey(namespace));
  }

  async onModuleDestroy(): Promise<void> {
    await this.redis.quit();
  }
}
