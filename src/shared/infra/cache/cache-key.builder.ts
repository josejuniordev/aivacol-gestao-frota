export interface CacheKeyParts {
  namespace: string;
  version: number;
  userId?: number;
  method: string;
  path: string;
  query: Record<string, unknown>;
}

export function buildCacheKey(parts: CacheKeyParts): string {
  const queryString = Object.keys(parts.query)
    .sort()
    .map((name) => `${name}=${JSON.stringify(parts.query[name])}`)
    .join('&');
  const scope = parts.userId === undefined ? 'shared' : `user:${parts.userId}`;

  return [
    'cache',
    parts.namespace,
    `v${parts.version}`,
    scope,
    parts.method,
    `${parts.path}?${queryString}`,
  ].join(':');
}
