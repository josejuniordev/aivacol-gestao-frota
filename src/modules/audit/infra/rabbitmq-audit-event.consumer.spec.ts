import { AmqpConnectionManager } from 'amqp-connection-manager';
import { Channel, ConsumeMessage } from 'amqplib';
import { PersistAuditEventUseCase } from '../application/use-cases/persist-audit-event.use-case';
import { RabbitMqAuditEventConsumer } from './rabbitmq-audit-event.consumer';

describe('RabbitMqAuditEventConsumer', () => {
  const execute = jest.fn();
  const channel = {
    ack: jest.fn(),
    nack: jest.fn(),
  } as unknown as jest.Mocked<Channel>;
  const consumer = new RabbitMqAuditEventConsumer(
    {} as AmqpConnectionManager,
    { execute } as unknown as PersistAuditEventUseCase,
  );

  const messageWith = (content: string) =>
    ({ content: Buffer.from(content) }) as ConsumeMessage;

  beforeEach(() => jest.resetAllMocks());

  it('persists the event and acknowledges the message', async () => {
    const message = messageWith(
      JSON.stringify({ method: 'GET', path: '/vehicles' }),
    );
    execute.mockResolvedValue(undefined);

    await consumer.handle(channel, message);

    expect(execute.mock.calls[0][0].event).toEqual({
      method: 'GET',
      path: '/vehicles',
    });
    expect(channel.ack).toHaveBeenCalledWith(message);
    expect(channel.nack).not.toHaveBeenCalled();
  });

  it('rejects without requeue when persisting fails', async () => {
    const message = messageWith(JSON.stringify({ method: 'GET' }));
    execute.mockRejectedValue(new Error('mongo down'));

    await consumer.handle(channel, message);

    expect(channel.nack).toHaveBeenCalledWith(message, false, false);
    expect(channel.ack).not.toHaveBeenCalled();
  });

  it('rejects without requeue when the payload is not valid JSON', async () => {
    const message = messageWith('not-json');

    await consumer.handle(channel, message);

    expect(execute).not.toHaveBeenCalled();
    expect(channel.nack).toHaveBeenCalledWith(message, false, false);
  });

  it('does not fail when the channel closes before acknowledging', async () => {
    execute.mockResolvedValue(undefined);
    channel.ack.mockImplementation(() => {
      throw new Error('Channel closing');
    });

    await expect(
      consumer.handle(channel, messageWith('{}')),
    ).resolves.toBeUndefined();
  });

  it('ignores a consumer cancellation notification', async () => {
    await consumer.handle(channel, null);

    expect(channel.ack).not.toHaveBeenCalled();
    expect(channel.nack).not.toHaveBeenCalled();
  });
});
