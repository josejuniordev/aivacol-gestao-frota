import { SetMetadata } from '@nestjs/common';

export const CACHED_METADATA = 'httpCache:cached';
export const INVALIDATES_CACHE_METADATA = 'httpCache:invalidates';

export interface CachedOptions {
  namespace: string;
  ttlConfigKey: string;
  perUser?: boolean;
}

export const Cached = (options: CachedOptions) =>
  SetMetadata(CACHED_METADATA, options);

export const InvalidatesCache = (namespace: string) =>
  SetMetadata(INVALIDATES_CACHE_METADATA, namespace);
