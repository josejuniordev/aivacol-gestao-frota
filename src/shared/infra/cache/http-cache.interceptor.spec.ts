import { CallHandler, ExecutionContext } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { Observable, firstValueFrom, of } from 'rxjs';
import {
  CACHED_METADATA,
  CachedOptions,
  INVALIDATES_CACHE_METADATA,
} from './cache.decorators';
import { CacheStore } from './cache-store';
import { HttpCacheInterceptor } from './http-cache.interceptor';

describe('HttpCacheInterceptor', () => {
  const handler = () => undefined;
  const store: jest.Mocked<CacheStore> = {
    get: jest.fn(),
    set: jest.fn(),
    currentVersion: jest.fn(),
    invalidateNamespace: jest.fn(),
  };
  const config = { getOrThrow: jest.fn().mockReturnValue(45) };
  let metadata: Record<string, unknown>;
  let request: Record<string, unknown>;
  let handle: jest.Mock;

  const reflector = {
    get: (key: string) => metadata[key],
  } as unknown as Reflector;
  const interceptor = new HttpCacheInterceptor(
    reflector,
    store,
    config as unknown as ConfigService,
  );

  const context = {
    getHandler: () => handler,
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext;

  const run = (): Promise<unknown> => {
    const result$ = interceptor.intercept(context, {
      handle,
    } as CallHandler) as Observable<unknown>;
    return firstValueFrom(result$);
  };

  const cachedOptions: CachedOptions = {
    namespace: 'vehicles',
    ttlConfigKey: 'cache.vehiclesTtlSeconds',
  };

  beforeEach(() => {
    jest.resetAllMocks();
    config.getOrThrow.mockReturnValue(45);
    metadata = {};
    request = {
      method: 'GET',
      path: '/vehicles',
      query: { page: '1' },
      user: { id: 7 },
    };
    handle = jest.fn().mockReturnValue(of({ fresh: true }));
    store.currentVersion.mockResolvedValue(2);
  });

  describe('cached routes', () => {
    beforeEach(() => {
      metadata[CACHED_METADATA] = cachedOptions;
    });

    it('returns the stored value without running the handler on a hit', async () => {
      store.get.mockResolvedValue({ stored: true });

      await expect(run()).resolves.toEqual({ stored: true });
      expect(handle).not.toHaveBeenCalled();
      expect(store.get).toHaveBeenCalledWith(
        'cache:vehicles:v2:shared:GET:/vehicles?page="1"',
      );
    });

    it('runs the handler and stores the result with the configured ttl on a miss', async () => {
      store.get.mockResolvedValue(null);

      await expect(run()).resolves.toEqual({ fresh: true });
      expect(config.getOrThrow).toHaveBeenCalledWith(
        'cache.vehiclesTtlSeconds',
      );
      expect(store.set).toHaveBeenCalledWith(
        'cache:vehicles:v2:shared:GET:/vehicles?page="1"',
        { fresh: true },
        45,
      );
    });

    it('segments the key by user when perUser is enabled', async () => {
      metadata[CACHED_METADATA] = { ...cachedOptions, perUser: true };
      store.get.mockResolvedValue(null);

      await run();

      expect(store.get).toHaveBeenCalledWith(
        'cache:vehicles:v2:user:7:GET:/vehicles?page="1"',
      );
    });

    it('serves the request from the handler when the cache read fails', async () => {
      store.get.mockRejectedValue(new Error('redis down'));
      store.set.mockRejectedValue(new Error('redis down'));

      await expect(run()).resolves.toEqual({ fresh: true });
    });

    it('skips the cache entirely when the version cannot be read', async () => {
      store.currentVersion.mockRejectedValue(new Error('redis down'));

      await expect(run()).resolves.toEqual({ fresh: true });
      expect(store.get).not.toHaveBeenCalled();
      expect(store.set).not.toHaveBeenCalled();
    });
  });

  describe('invalidating routes', () => {
    beforeEach(() => {
      metadata[INVALIDATES_CACHE_METADATA] = 'vehicles';
      request = { ...request, method: 'POST' };
    });

    it('invalidates the namespace after the handler succeeds', async () => {
      await expect(run()).resolves.toEqual({ fresh: true });

      expect(store.invalidateNamespace).toHaveBeenCalledWith('vehicles');
    });

    it('does not invalidate when the handler fails', async () => {
      handle.mockReturnValue(
        new Observable((subscriber) => subscriber.error(new Error('boom'))),
      );

      await expect(run()).rejects.toThrow('boom');
      expect(store.invalidateNamespace).not.toHaveBeenCalled();
    });

    it('still answers when the invalidation fails', async () => {
      store.invalidateNamespace.mockRejectedValue(new Error('redis down'));

      await expect(run()).resolves.toEqual({ fresh: true });
    });
  });

  it('leaves undecorated routes untouched', async () => {
    await expect(run()).resolves.toEqual({ fresh: true });
    expect(store.get).not.toHaveBeenCalled();
    expect(store.invalidateNamespace).not.toHaveBeenCalled();
  });
});
