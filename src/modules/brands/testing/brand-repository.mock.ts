import { Brand } from '../domain/brand';
import { BrandRepository } from '../domain/brand.repository';

export function createBrandRepositoryMock(): jest.Mocked<BrandRepository> {
  return {
    findById: jest.fn(),
    findByName: jest.fn(),
    search: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    hasModels: jest.fn(),
    remove: jest.fn(),
  };
}

export function buildBrand(overrides: Partial<Brand> = {}): Brand {
  return {
    id: 1,
    name: 'Chevrolet',
    createdAt: new Date('2026-01-01T00:00:00Z'),
    updatedAt: new Date('2026-01-01T00:00:00Z'),
    createdBy: { id: 1, nickname: 'aivacol' },
    ...overrides,
  };
}
