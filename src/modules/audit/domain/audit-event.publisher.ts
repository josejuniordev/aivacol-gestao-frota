import { AuditEvent } from './audit-event';

export abstract class AuditEventPublisher {
  abstract publish(event: AuditEvent): Promise<void>;
}
