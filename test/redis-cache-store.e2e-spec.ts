import { ConfigModule } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { configuration } from '../src/config/configuration';
import { envValidationSchema } from '../src/config/env.validation';
import { CacheStore } from '../src/shared/infra/cache/cache-store';
import { CacheModule } from '../src/shared/infra/cache/cache.module';

describe('RedisCacheStore (integration)', () => {
  const namespace = `test-${Date.now()}`;
  let moduleRef: TestingModule;
  let store: CacheStore;

  beforeAll(async () => {
    moduleRef = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          load: [configuration],
          validationSchema: envValidationSchema,
        }),
        CacheModule,
      ],
    }).compile();
    store = moduleRef.get(CacheStore);
  });

  afterAll(async () => {
    await moduleRef.close();
  });

  it('stores and reads JSON values', async () => {
    await store.set(`${namespace}:a`, { id: 1, tags: ['x'] }, 30);

    await expect(store.get(`${namespace}:a`)).resolves.toEqual({
      id: 1,
      tags: ['x'],
    });
  });

  it('returns null for a missing key', async () => {
    await expect(store.get(`${namespace}:missing`)).resolves.toBeNull();
  });

  it('expires values after the ttl', async () => {
    await store.set(`${namespace}:short`, 'value', 1);
    await new Promise((resolve) => setTimeout(resolve, 1500));

    await expect(store.get(`${namespace}:short`)).resolves.toBeNull();
  });

  it('increments the namespace version on invalidation', async () => {
    const before = await store.currentVersion(namespace);
    await store.invalidateNamespace(namespace);

    await expect(store.currentVersion(namespace)).resolves.toBe(before + 1);
  });
});
