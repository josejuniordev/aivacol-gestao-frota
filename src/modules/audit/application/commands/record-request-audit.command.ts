import { AuditedUser } from '../../domain/audit-event';

export class RecordRequestAuditCommand {
  constructor(
    readonly occurredAt: Date,
    readonly method: string,
    readonly path: string,
    readonly query: Record<string, unknown>,
    readonly body: unknown,
    readonly statusCode: number,
    readonly durationMs: number,
    readonly user?: AuditedUser,
    readonly ip?: string,
    readonly userAgent?: string,
  ) {}
}
