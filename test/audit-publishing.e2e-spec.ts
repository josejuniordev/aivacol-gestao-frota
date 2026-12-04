import { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AmqpConnectionManager, connect } from 'amqp-connection-manager';
import { Channel, ConsumeMessage } from 'amqplib';
import * as request from 'supertest';
import {
  AUDIT_REQUEST_ROUTING_KEY,
  EVENTS_EXCHANGE,
} from '../src/shared/infra/messaging/rabbitmq.constants';
import { createE2eApplication } from './support/e2e-app';

describe('Audit publishing (e2e)', () => {
  let app: INestApplication;
  let connection: AmqpConnectionManager;
  const nickname = `udit-${Date.now()}`;
  let received: Array<Record<string, any>>;

  const waitFor = async (predicate: () => boolean): Promise<void> => {
    const deadline = Date.now() + 5000;
    while (!predicate() && Date.now() < deadline) {
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
  };

  beforeAll(async () => {
    app = await createE2eApplication();
    received = [];
    connection = connect([
      app.get(ConfigService).getOrThrow<string>('rabbitmq.url'),
    ]);
    await connection
      .createChannel({
        setup: async (channel: Channel) => {
          await channel.assertExchange(EVENTS_EXCHANGE, 'topic', {
            durable: true,
          });
          const { queue } = await channel.assertQueue('', { exclusive: true });
          await channel.bindQueue(
            queue,
            EVENTS_EXCHANGE,
            AUDIT_REQUEST_ROUTING_KEY,
          );
          await channel.consume(
            queue,
            (message: ConsumeMessage | null) => {
              if (message) {
                received.push(JSON.parse(message.content.toString()));
              }
            },
            { noAck: true },
          );
        },
      })
      .waitForConnect();
  });

  afterAll(async () => {
    await connection.close();
    await app.close();
  });

  it('publishes an audit event for every request without leaking passwords', async () => {
    await request(app.getHttpServer())
      .post('/v1/auth/login')
      .send({ nickname, password: 'wrong-password' })
      .expect(401);
    await waitFor(() =>
      received.some((event) => event.body?.nickname === nickname),
    );

    const event = received.find((item) => item.body?.nickname === nickname);
    expect(event).toMatchObject({
      method: 'POST',
      statusCode: 401,
      path: '/v1/auth/login',
      body: { nickname, password: '[REDACTED]' },
    });
    expect(event?.durationMs).toBeGreaterThanOrEqual(0);
    expect(JSON.stringify(received)).not.toContain('wrong-password');
  });

  it('does not publish health checks', async () => {
    await request(app.getHttpServer()).get('/health').expect(200);
    await new Promise((resolve) => setTimeout(resolve, 500));

    expect(received.some((event) => event.path === '/health')).toBe(false);
  });
});
