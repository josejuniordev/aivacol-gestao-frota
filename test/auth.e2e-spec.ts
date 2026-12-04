import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as request from 'supertest';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module';
import { seedDefaultUser } from '../src/database/seeds/users.seed';
import { DomainExceptionFilter } from '../src/shared/infra/http/domain-exception.filter';

describe('Auth (e2e)', () => {
  let password: string;
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    password = process.env.SEED_USER_PASSWORD as string;
    app = moduleFixture.createNestApplication();
    app.useGlobalFilters(new DomainExceptionFilter());
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
    await seedDefaultUser(app.get(DataSource), password);
  });

  afterAll(async () => {
    await app.close();
  });

  it('returns a token for valid credentials', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ nickname: 'aivacol', password })
      .expect(200);

    expect(response.body.accessToken).toEqual(expect.any(String));
  });

  it('rejects invalid credentials', () => {
    return request(app.getHttpServer())
      .post('/auth/login')
      .send({ nickname: 'aivacol', password: 'wrong' })
      .expect(401);
  });

  it('rejects a malformed login body', () => {
    return request(app.getHttpServer())
      .post('/auth/login')
      .send({ nickname: 'aivacol' })
      .expect(400);
  });

  it('blocks protected routes without a token', () => {
    return request(app.getHttpServer()).get('/auth/me').expect(401);
  });

  it('blocks protected routes with an invalid token', () => {
    return request(app.getHttpServer())
      .get('/auth/me')
      .set('Authorization', 'Bearer invalid.token.value')
      .expect(401);
  });

  it('serves the authenticated user with a valid token', async () => {
    const login = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ nickname: 'aivacol', password });

    const response = await request(app.getHttpServer())
      .get('/auth/me')
      .set('Authorization', `Bearer ${login.body.accessToken}`)
      .expect(200);

    expect(response.body).toMatchObject({ nickname: 'aivacol' });
    expect(response.body).not.toHaveProperty('passwordHash');
  });
});
