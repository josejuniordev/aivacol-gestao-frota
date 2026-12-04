import { Injectable } from '@nestjs/common';
import { UseCase } from '../../../../shared/application/use-case';
import { AuditLogRepository } from '../../domain/audit-log.repository';
import { PersistAuditEventCommand } from '../commands/persist-audit-event.command';

@Injectable()
export class PersistAuditEventUseCase implements UseCase<
  PersistAuditEventCommand,
  void
> {
  constructor(private readonly auditLogs: AuditLogRepository) {}

  execute(command: PersistAuditEventCommand): Promise<void> {
    return this.auditLogs.save(command.event);
  }
}
