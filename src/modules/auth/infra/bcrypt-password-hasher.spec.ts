import { BcryptPasswordHasher } from './bcrypt-password-hasher';

describe('BcryptPasswordHasher', () => {
  const hasher = new BcryptPasswordHasher();

  it('hashes without exposing the plain text and verifies it later', async () => {
    const hash = await hasher.hash('s3cret-pass');

    expect(hash).not.toContain('s3cret-pass');
    await expect(hasher.matches('s3cret-pass', hash)).resolves.toBe(true);
    await expect(hasher.matches('other', hash)).resolves.toBe(false);
  });
});
