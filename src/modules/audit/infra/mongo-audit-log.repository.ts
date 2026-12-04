import { Inject, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { Collection, Db } from 'mongodb';
import { MONGO_DATABASE } from '../../../shared/infra/database/mongo.module';
import { AuditEvent } from '../domain/audit-event';
import { AuditLogRepository } from '../domain/audit-log.repository';

export const AUDIT_LOGS_COLLECTION = 'audit_logs';

interface AuditLogDocument extends Omit<AuditEvent, 'occurredAt'> {
  occurredAt: Date;
  receivedAt: Date;
}

@Injectable()
export class MongoAuditLogRepository
  implements AuditLogRepository, OnModuleInit
{
  private readonly logger = new Logger(MongoAuditLogRepository.name);
  private readonly collection: Collection<AuditLogDocument>;

  constructor(@Inject(MONGO_DATABASE) database: Db) {
    this.collection = database.collection(AUDIT_LOGS_COLLECTION);
  }

  async onModuleInit(): Promise<void> {
    try {
      await this.collection.createIndex({ occurredAt: -1 });
      await this.collection.createIndex({ 'user.nickname': 1, occurredAt: -1 });
    } catch (error) {
      this.logger.warn(
        `Audit indexes were not created: ${(error as Error).message}`,
      );
    }
  }

  async save(event: AuditEvent): Promise<void> {
    await this.collection.insertOne({
      ...event,
      occurredAt: new Date(event.occurredAt),
      receivedAt: new Date(),
    });
  }
}
