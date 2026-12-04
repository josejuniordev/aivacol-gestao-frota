import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { createE2eApplication, loginAsDefaultUser } from './support/e2e-app';

describe('Auth (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createE2eApplication();
  });

  afterAll(async () => {
    await app.close();
  });

  it('returns a token for valid credentials', async () => {
    const token = await loginAsDefaultUser(app);

    expect(token).toEqual(expect.any(String));
  });

  it('describes the token with type and lifetime in seconds', async () => {
    const response = await request(app.getHttpServer())
      .post('/v1/auth/login')
      .send({
        nickname: 'aivacol',
        password: process.env.SEED_USER_PASSWORD,
      })
      .expect(200);

    expect(response.body).toMatchObject({
      tokenType: 'Bearer',
      expiresIn: 3600,
    });
  });

  it('rejects invalid credentials', () => {
    return request(app.getHttpServer())
      .post('/v1/auth/login')
      .send({ nickname: 'aivacol', password: 'wrong' })
      .expect(401);
  });

  it('rejects a malformed login body', () => {
    return request(app.getHttpServer())
      .post('/v1/auth/login')
      .send({ nickname: 'aivacol' })
      .expect(400);
  });

  it('blocks protected routes without a token', () => {
    return request(app.getHttpServer()).get('/v1/auth/me').expect(401);
  });

  it('blocks protected routes with an invalid token', () => {
    return request(app.getHttpServer())
      .get('/v1/auth/me')
      .set('Authorization', 'Bearer invalid.token.value')
      .expect(401);
  });

  it('serves the authenticated user with a valid token', async () => {
    const token = await loginAsDefaultUser(app);

    const response = await request(app.getHttpServer())
      .get('/v1/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(response.body).toMatchObject({ nickname: 'aivacol' });
    expect(response.body).not.toHaveProperty('passwordHash');
  });
});
