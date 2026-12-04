import { AuditUser } from '../../../shared/domain/audit-user';

export interface ModelBrand {
  id: number;
  name: string;
}

export interface Model {
  id: number;
  name: string;
  brandId: number;
  brand: ModelBrand;
  createdAt: Date;
  updatedAt: Date;
  createdBy: AuditUser;
}
