export interface AuditedUser {
  id: number;
  nickname: string;
}

export interface AuditEvent {
  occurredAt: string;
  method: string;
  path: string;
  query: Record<string, unknown>;
  body?: unknown;
  statusCode: number;
  durationMs: number;
  user?: AuditedUser;
  ip?: string;
  userAgent?: string;
}
