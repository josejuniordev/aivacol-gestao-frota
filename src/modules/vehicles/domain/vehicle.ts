import { AuditUser } from '../../../shared/domain/audit-user';

export interface VehicleModelSummary {
  id: number;
  name: string;
  brand: {
    id: number;
    name: string;
  };
}

export interface Vehicle {
  id: number;
  licensePlate: string;
  chassis: string;
  renavam: string;
  year: number;
  modelId: number;
  model: VehicleModelSummary;
  createdAt: Date;
  updatedAt: Date;
  createdBy: AuditUser;
}
