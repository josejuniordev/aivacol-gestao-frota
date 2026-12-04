import { loadSeedVehicles } from './vehicles.seed';

describe('seed_vehicles.json', () => {
  const vehicles = loadSeedVehicles();

  it('contains valid vehicles', () => {
    expect(vehicles.length).toBeGreaterThan(0);
  });

  it('has no repeated license plate, chassis or renavam', () => {
    const unique = (values: string[]) => new Set(values).size === values.length;

    expect(unique(vehicles.map((item) => item.licensePlate))).toBe(true);
    expect(unique(vehicles.map((item) => item.chassis))).toBe(true);
    expect(unique(vehicles.map((item) => item.renavam))).toBe(true);
  });
});
