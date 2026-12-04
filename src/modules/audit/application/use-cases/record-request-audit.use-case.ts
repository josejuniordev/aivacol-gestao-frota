import { Injectable } from '@nestjs/common';
import { UseCase } from '../../../../shared/application/use-case';
import { AuditEventPublisher } from '../../domain/audit-event.publisher';
import { redactSensitiveData } from '../../domain/sensitive-data';
import { RecordRequestAuditCommand } from '../commands/record-request-audit.command';

@Injectable()
export class RecordRequestAuditUseCase implements UseCase<
  RecordRequestAuditCommand,
  void
> {
  constructor(private readonly publisher: AuditEventPublisher) {}

  async execute(command: RecordRequestAuditCommand): Promise<void> {
    await this.publisher.publish({
      occurredAt: command.occurredAt.toISOString(),
      method: command.method,
      path: command.path,
      query: redactSensitiveData(command.query) as Record<string, unknown>,
      body: redactSensitiveData(command.body),
      statusCode: command.statusCode,
      durationMs: command.durationMs,
      user: command.user,
      ip: command.ip,
      userAgent: command.userAgent,
    });
  }
}
