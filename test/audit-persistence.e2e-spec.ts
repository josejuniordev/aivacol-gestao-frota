import { INestApplication } from '@nestjs/common';
import { Db } from 'mongodb';
import * as request from 'supertest';
import { AUDIT_LOGS_COLLECTION } from '../src/modules/audit/infra/mongo-audit-log.repository';
import { MONGO_DATABASE } from '../src/shared/infra/database/mongo.module';
import { createE2eApplication, loginAsDefaultUser } from './support/e2e-app';

describe('Audit persistence (e2e)', () => {
  const marker = `audit-trail-${Date.now()}`;
  let app: INestApplication;
  let database: Db;

  const findLogs = (filter: Record<string, unknown>) =>
    database.collection(AUDIT_LOGS_COLLECTION).find(filter).toArray();

  const waitForLogs = async (filter: Record<string, unknown>) => {
    const deadline = Date.now() + 8000;
    let logs = await findLogs(filter);
    while (logs.length === 0 && Date.now() < deadline) {
      await new Promise((resolve) => setTimeout(resolve, 100));
      logs = await findLogs(filter);
    }
    return logs;
  };

  beforeAll(async () => {
    app = await createE2eApplication();
    database = app.get(MONGO_DATABASE);
  });

  afterAll(async () => {
    await database
      .collection(AUDIT_LOGS_COLLECTION)
      .deleteMany({ 'query.name': marker });
    await app.close();
  });

  it('stores authenticated interactions with the user and outcome', async () => {
    const token = await loginAsDefaultUser(app);

    await request(app.getHttpServer())
      .get('/v1/brands')
      .query({ name: marker })
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    const [log] = await waitForLogs({ 'query.name': marker });
    expect(log).toMatchObject({
      method: 'GET',
      path: '/v1/brands',
      statusCode: 200,
      user: { nickname: 'aivacol' },
    });
    expect(log.occurredAt).toBeInstanceOf(Date);
    expect(log.receivedAt).toBeInstanceOf(Date);
  });

  it('stores rejected interactions too', async () => {
    await request(app.getHttpServer())
      .get('/v1/brands')
      .query({ name: marker })
      .expect(401);

    const logs = await waitForLogs({ 'query.name': marker, statusCode: 401 });
    expect(logs).toHaveLength(1);
    expect(logs[0].user).toBeUndefined();
  });
});
