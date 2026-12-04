import { AuditUser } from '../../domain/audit-user';

export function toAuditUser(user: AuditUser): AuditUser {
  return { id: user.id, nickname: user.nickname };
}
