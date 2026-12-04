import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as request from 'supertest';
import { DataSource } from 'typeorm';
import { AppModule } from '../../src/app.module';
import { configureApplication } from '../../src/app.setup';
import { seedDefaultUser } from '../../src/database/seeds/users.seed';

export async function createE2eApplication(): Promise<INestApplication> {
  const moduleFixture = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();
  const app = moduleFixture.createNestApplication();
  configureApplication(app);
  await app.init();
  await seedDefaultUser(
    app.get(DataSource),
    process.env.SEED_USER_PASSWORD as string,
  );
  return app;
}

export async function loginAsDefaultUser(
  app: INestApplication,
): Promise<string> {
  const response = await request(app.getHttpServer())
    .post('/v1/auth/login')
    .send({
      nickname: 'aivacol',
      password: process.env.SEED_USER_PASSWORD,
    })
    .expect(200);
  return response.body.accessToken;
}
