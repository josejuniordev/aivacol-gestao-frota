export abstract class CacheStore {
  abstract get<T>(key: string): Promise<T | null>;
  abstract set(key: string, value: unknown, ttlSeconds: number): Promise<void>;
  abstract currentVersion(namespace: string): Promise<number>;
  abstract invalidateNamespace(namespace: string): Promise<void>;
}
