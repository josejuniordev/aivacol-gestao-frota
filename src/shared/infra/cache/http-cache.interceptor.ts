import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { Observable, from, mergeMap, of } from 'rxjs';
import { buildCacheKey } from './cache-key.builder';
import {
  CACHED_METADATA,
  CachedOptions,
  INVALIDATES_CACHE_METADATA,
} from './cache.decorators';
import { CacheStore } from './cache-store';

@Injectable()
export class HttpCacheInterceptor implements NestInterceptor {
  private readonly logger = new Logger(HttpCacheInterceptor.name);

  constructor(
    private readonly reflector: Reflector,
    private readonly store: CacheStore,
    private readonly config: ConfigService,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const handler = context.getHandler();
    const cachedOptions = this.reflector.get<CachedOptions | undefined>(
      CACHED_METADATA,
      handler,
    );
    if (cachedOptions) {
      return from(this.readThrough(context, next, cachedOptions)).pipe(
        mergeMap((result$) => result$),
      );
    }

    const invalidatedNamespace = this.reflector.get<string | undefined>(
      INVALIDATES_CACHE_METADATA,
      handler,
    );
    if (invalidatedNamespace) {
      return next.handle().pipe(
        mergeMap(async (result) => {
          await this.ignoringStoreFailure(() =>
            this.store.invalidateNamespace(invalidatedNamespace),
          );
          return result;
        }),
      );
    }

    return next.handle();
  }

  private async readThrough(
    context: ExecutionContext,
    next: CallHandler,
    options: CachedOptions,
  ): Promise<Observable<unknown>> {
    const key = await this.resolveKey(context, options);

    if (key) {
      const hit = await this.ignoringStoreFailure(() =>
        this.store.get<unknown>(key),
      );
      if (hit !== null && hit !== undefined) {
        return of(hit);
      }
    }

    const ttlSeconds = this.config.getOrThrow<number>(options.ttlConfigKey);
    return next.handle().pipe(
      mergeMap(async (result) => {
        if (key) {
          await this.ignoringStoreFailure(() =>
            this.store.set(key, result, ttlSeconds),
          );
        }
        return result;
      }),
    );
  }

  private async resolveKey(
    context: ExecutionContext,
    options: CachedOptions,
  ): Promise<string | null> {
    const request = context
      .switchToHttp()
      .getRequest<Request & { user?: { id: number } }>();

    const version = await this.ignoringStoreFailure(() =>
      this.store.currentVersion(options.namespace),
    );
    if (version === null) {
      return null;
    }

    return buildCacheKey({
      namespace: options.namespace,
      version,
      userId: options.perUser ? request.user?.id : undefined,
      method: request.method,
      path: request.path,
      query: request.query as Record<string, unknown>,
    });
  }

  private async ignoringStoreFailure<T>(
    operation: () => Promise<T>,
  ): Promise<T | null> {
    try {
      return await operation();
    } catch (error) {
      this.logger.warn(
        `Cache unavailable, continuing without it: ${(error as Error).message}`,
      );
      return null;
    }
  }
}
