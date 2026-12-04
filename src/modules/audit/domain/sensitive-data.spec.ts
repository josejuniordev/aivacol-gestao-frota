import { redactSensitiveData } from './sensitive-data';

describe('redactSensitiveData', () => {
  it('redacts sensitive keys at any depth', () => {
    const result = redactSensitiveData({
      nickname: 'aivacol',
      password: 'secret',
      nested: { accessToken: 'jwt', list: [{ clientSecret: 'x', ok: 1 }] },
    });

    expect(result).toEqual({
      nickname: 'aivacol',
      password: '[REDACTED]',
      nested: {
        accessToken: '[REDACTED]',
        list: [{ clientSecret: '[REDACTED]', ok: 1 }],
      },
    });
  });

  it('keeps primitives and empty values untouched', () => {
    expect(redactSensitiveData(undefined)).toBeUndefined();
    expect(redactSensitiveData(null)).toBeNull();
    expect(redactSensitiveData('text')).toBe('text');
    expect(redactSensitiveData(10)).toBe(10);
  });

  it('does not mutate the original object', () => {
    const original = { password: 'secret' };

    redactSensitiveData(original);

    expect(original.password).toBe('secret');
  });
});
