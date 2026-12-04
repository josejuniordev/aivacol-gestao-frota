import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { RecordRequestAuditUseCase } from './application/use-cases/record-request-audit.use-case';
import { PersistAuditEventUseCase } from './application/use-cases/persist-audit-event.use-case';
import { AuditEventPublisher } from './domain/audit-event.publisher';
import { AuditLogRepository } from './domain/audit-log.repository';
import { MongoAuditLogRepository } from './infra/mongo-audit-log.repository';
import { RabbitMqAuditEventConsumer } from './infra/rabbitmq-audit-event.consumer';
import { RabbitMqAuditEventPublisher } from './infra/rabbitmq-audit-event.publisher';
import { AuditMiddleware } from './presentation/audit.middleware';

@Module({
  providers: [
    RecordRequestAuditUseCase,
    PersistAuditEventUseCase,
    AuditMiddleware,
    RabbitMqAuditEventConsumer,
    { provide: AuditLogRepository, useClass: MongoAuditLogRepository },
    { provide: AuditEventPublisher, useClass: RabbitMqAuditEventPublisher },
  ],
})
export class AuditModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(AuditMiddleware).forRoutes('*');
  }
}
