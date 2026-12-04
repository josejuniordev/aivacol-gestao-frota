import { AuditUser } from '../../../shared/domain/audit-user';

export interface Brand {
  id: number;
  name: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: AuditUser;
}
