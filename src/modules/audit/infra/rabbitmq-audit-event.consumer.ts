import {
  Inject,
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { AmqpConnectionManager, ChannelWrapper } from 'amqp-connection-manager';
import { Channel, ConsumeMessage } from 'amqplib';
import {
  AUDIT_REQUEST_ROUTING_KEY,
  EVENTS_EXCHANGE,
  RABBITMQ_CONNECTION,
} from '../../../shared/infra/messaging/rabbitmq.constants';
import { PersistAuditEventCommand } from '../application/commands/persist-audit-event.command';
import { PersistAuditEventUseCase } from '../application/use-cases/persist-audit-event.use-case';
import {
  AUDIT_DEAD_LETTER_QUEUE,
  AUDIT_QUEUE,
  DEAD_LETTER_EXCHANGE,
} from './audit-messaging.constants';

const PREFETCH_COUNT = 20;

@Injectable()
export class RabbitMqAuditEventConsumer
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(RabbitMqAuditEventConsumer.name);
  private channelWrapper: ChannelWrapper;
  private readonly inFlight = new Set<Promise<void>>();

  constructor(
    @Inject(RABBITMQ_CONNECTION)
    private readonly connection: AmqpConnectionManager,
    private readonly persistAuditEvent: PersistAuditEventUseCase,
  ) {}

  onModuleInit(): void {
    this.channelWrapper = this.connection.createChannel({
      setup: (channel: Channel) => this.declareTopologyAndConsume(channel),
    });
  }

  async onModuleDestroy(): Promise<void> {
    await this.channelWrapper.cancelAll();
    await Promise.allSettled([...this.inFlight]);
    await this.channelWrapper.close();
  }

  async handle(
    channel: Channel,
    message: ConsumeMessage | null,
  ): Promise<void> {
    if (!message) {
      return;
    }

    try {
      const event = JSON.parse(message.content.toString());
      await this.persistAuditEvent.execute(new PersistAuditEventCommand(event));
    } catch (error) {
      this.logger.error(
        `Audit event sent to the dead letter queue: ${(error as Error).message}`,
      );
      this.settle(() => channel.nack(message, false, false));
      return;
    }
    this.settle(() => channel.ack(message));
  }

  private settle(acknowledgement: () => void): void {
    try {
      acknowledgement();
    } catch (error) {
      this.logger.warn(
        `Message acknowledgement skipped, it will be redelivered: ${(error as Error).message}`,
      );
    }
  }

  private async declareTopologyAndConsume(channel: Channel): Promise<void> {
    await channel.assertExchange(EVENTS_EXCHANGE, 'topic', { durable: true });
    await channel.assertExchange(DEAD_LETTER_EXCHANGE, 'topic', {
      durable: true,
    });

    await channel.assertQueue(AUDIT_DEAD_LETTER_QUEUE, { durable: true });
    await channel.bindQueue(
      AUDIT_DEAD_LETTER_QUEUE,
      DEAD_LETTER_EXCHANGE,
      AUDIT_REQUEST_ROUTING_KEY,
    );

    await channel.assertQueue(AUDIT_QUEUE, {
      durable: true,
      arguments: { 'x-dead-letter-exchange': DEAD_LETTER_EXCHANGE },
    });
    await channel.bindQueue(
      AUDIT_QUEUE,
      EVENTS_EXCHANGE,
      AUDIT_REQUEST_ROUTING_KEY,
    );

    await channel.prefetch(PREFETCH_COUNT);
    await channel.consume(AUDIT_QUEUE, (message) => {
      const processing = this.handle(channel, message);
      this.inFlight.add(processing);
      void processing.finally(() => this.inFlight.delete(processing));
    });
  }
}
