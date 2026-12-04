import { AuditEvent } from './audit-event';

export abstract class AuditLogRepository {
  abstract save(event: AuditEvent): Promise<void>;
}
