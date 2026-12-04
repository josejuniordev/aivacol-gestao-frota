import { Inject, Injectable } from '@nestjs/common';
import { AmqpConnectionManager, ChannelWrapper } from 'amqp-connection-manager';
import { Channel } from 'amqplib';
import {
  AUDIT_REQUEST_ROUTING_KEY,
  EVENTS_EXCHANGE,
  RABBITMQ_CONNECTION,
} from '../../../shared/infra/messaging/rabbitmq.constants';
import { AuditEvent } from '../domain/audit-event';
import { AuditEventPublisher } from '../domain/audit-event.publisher';

@Injectable()
export class RabbitMqAuditEventPublisher implements AuditEventPublisher {
  private readonly channel: ChannelWrapper;

  constructor(@Inject(RABBITMQ_CONNECTION) connection: AmqpConnectionManager) {
    this.channel = connection.createChannel({
      json: true,
      setup: (channel: Channel) =>
        channel.assertExchange(EVENTS_EXCHANGE, 'topic', { durable: true }),
    });
  }

  async publish(event: AuditEvent): Promise<void> {
    await this.channel.publish(
      EVENTS_EXCHANGE,
      AUDIT_REQUEST_ROUTING_KEY,
      event,
      { persistent: true, contentType: 'application/json' },
    );
  }
}
