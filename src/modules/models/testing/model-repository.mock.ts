import { Model } from '../domain/model';
import { ModelRepository } from '../domain/model.repository';

export function createModelRepositoryMock(): jest.Mocked<ModelRepository> {
  return {
    findById: jest.fn(),
    findByNameAndBrand: jest.fn(),
    search: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    hasVehicles: jest.fn(),
    remove: jest.fn(),
  };
}

export function buildModel(overrides: Partial<Model> = {}): Model {
  return {
    id: 1,
    name: 'Tracker',
    brandId: 1,
    brand: { id: 1, name: 'Chevrolet' },
    createdAt: new Date('2026-01-01T00:00:00Z'),
    updatedAt: new Date('2026-01-01T00:00:00Z'),
    createdBy: { id: 1, nickname: 'aivacol' },
    ...overrides,
  };
}
