import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { RecordRequestAuditUseCase } from './application/use-cases/record-request-audit.use-case';
import { AuditEventPublisher } from './domain/audit-event.publisher';
import { RabbitMqAuditEventPublisher } from './infra/rabbitmq-audit-event.publisher';
import { AuditMiddleware } from './presentation/audit.middleware';

@Module({
  providers: [
    RecordRequestAuditUseCase,
    AuditMiddleware,
    { provide: AuditEventPublisher, useClass: RabbitMqAuditEventPublisher },
  ],
})
export class AuditModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(AuditMiddleware).forRoutes('*');
  }
}
