import { Global, Inject, Module, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AmqpConnectionManager, connect } from 'amqp-connection-manager';
import { AppConfig } from '../../../config/configuration';
import { RABBITMQ_CONNECTION } from './rabbitmq.constants';

@Global()
@Module({
  providers: [
    {
      provide: RABBITMQ_CONNECTION,
      inject: [ConfigService],
      useFactory: (config: ConfigService<AppConfig, true>) =>
        connect([config.get('rabbitmq', { infer: true }).url]),
    },
  ],
  exports: [RABBITMQ_CONNECTION],
})
export class RabbitMqModule implements OnModuleDestroy {
  constructor(
    @Inject(RABBITMQ_CONNECTION)
    private readonly connection: AmqpConnectionManager,
  ) {}

  async onModuleDestroy(): Promise<void> {
    await this.connection.close();
  }
}
