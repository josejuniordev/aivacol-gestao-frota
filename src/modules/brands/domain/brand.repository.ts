import { Page, PageRequest } from '../../../shared/application/pagination';
import { Brand } from './brand';

export interface BrandSearchCriteria extends PageRequest {
  name?: string;
}

export abstract class BrandRepository {
  abstract findById(id: number): Promise<Brand | null>;
  abstract findByName(name: string): Promise<Brand | null>;
  abstract search(criteria: BrandSearchCriteria): Promise<Page<Brand>>;
  abstract create(data: { name: string; createdById: number }): Promise<Brand>;
  abstract update(id: number, data: { name: string }): Promise<Brand>;
  abstract hasModels(id: number): Promise<boolean>;
  abstract remove(id: number): Promise<void>;
}
