import { Vehicle } from '../domain/vehicle';
import { VehicleRepository } from '../domain/vehicle.repository';

export function createVehicleRepositoryMock(): jest.Mocked<VehicleRepository> {
  return {
    findById: jest.fn(),
    findByLicensePlate: jest.fn(),
    findByChassis: jest.fn(),
    findByRenavam: jest.fn(),
    search: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };
}

export function buildVehicle(overrides: Partial<Vehicle> = {}): Vehicle {
  return {
    id: 1,
    licensePlate: 'ABC1D23',
    chassis: '9BGKS48U0RG123456',
    renavam: '12345678900',
    year: 2024,
    modelId: 1,
    model: { id: 1, name: 'Tracker', brand: { id: 1, name: 'Chevrolet' } },
    createdAt: new Date('2026-01-01T00:00:00Z'),
    updatedAt: new Date('2026-01-01T00:00:00Z'),
    createdBy: { id: 1, nickname: 'aivacol' },
    ...overrides,
  };
}
