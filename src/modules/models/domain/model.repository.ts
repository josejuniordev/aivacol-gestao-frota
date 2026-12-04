import { Page, PageRequest } from '../../../shared/application/pagination';
import { Model } from './model';

export interface ModelSearchCriteria extends PageRequest {
  name?: string;
  brandId?: number;
}

export interface ModelData {
  name: string;
  brandId: number;
}

export abstract class ModelRepository {
  abstract findById(id: number): Promise<Model | null>;
  abstract findByNameAndBrand(
    name: string,
    brandId: number,
  ): Promise<Model | null>;
  abstract search(criteria: ModelSearchCriteria): Promise<Page<Model>>;
  abstract create(data: ModelData & { createdById: number }): Promise<Model>;
  abstract update(id: number, data: ModelData): Promise<Model>;
  abstract hasVehicles(id: number): Promise<boolean>;
  abstract remove(id: number): Promise<void>;
}
