import { buildCacheKey } from './cache-key.builder';

describe('buildCacheKey', () => {
  const base = {
    namespace: 'vehicles',
    version: 3,
    method: 'GET',
    path: '/vehicles',
    query: {},
  };

  it('includes namespace, version, method and path', () => {
    expect(buildCacheKey(base)).toBe('cache:vehicles:v3:shared:GET:/vehicles?');
  });

  it('produces the same key regardless of the query parameter order', () => {
    const first = buildCacheKey({
      ...base,
      query: { page: '1', year: '2024' },
    });
    const second = buildCacheKey({
      ...base,
      query: { year: '2024', page: '1' },
    });

    expect(first).toBe(second);
  });

  it('produces different keys for different filters', () => {
    const first = buildCacheKey({ ...base, query: { year: '2024' } });
    const second = buildCacheKey({ ...base, query: { year: '2023' } });

    expect(first).not.toBe(second);
  });

  it('segments the key by user when a user id is given', () => {
    const first = buildCacheKey({ ...base, userId: 1 });
    const second = buildCacheKey({ ...base, userId: 2 });

    expect(first).toContain(':user:1:');
    expect(first).not.toBe(second);
  });

  it('changes when the namespace version changes', () => {
    expect(buildCacheKey(base)).not.toBe(
      buildCacheKey({ ...base, version: 4 }),
    );
  });
});
