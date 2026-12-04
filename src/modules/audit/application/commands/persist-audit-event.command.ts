import { AuditEvent } from '../../domain/audit-event';

export class PersistAuditEventCommand {
  constructor(readonly event: AuditEvent) {}
}
