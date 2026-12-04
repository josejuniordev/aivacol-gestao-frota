import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { APP_INTERCEPTOR } from '@nestjs/core';
import Redis from 'ioredis';
import { AppConfig } from '../../../config/configuration';
import { CacheStore } from './cache-store';
import { HttpCacheInterceptor } from './http-cache.interceptor';
import { REDIS_CLIENT, RedisCacheStore } from './redis-cache-store';

@Global()
@Module({
  providers: [
    {
      provide: REDIS_CLIENT,
      inject: [ConfigService],
      useFactory: (config: ConfigService<AppConfig, true>) => {
        const { host, port } = config.get('redis', { infer: true });
        return new Redis({
          host,
          port,
          maxRetriesPerRequest: 1,
          commandTimeout: 1000,
        });
      },
    },
    { provide: CacheStore, useClass: RedisCacheStore },
    { provide: APP_INTERCEPTOR, useClass: HttpCacheInterceptor },
  ],
  exports: [CacheStore],
})
export class CacheModule {}
