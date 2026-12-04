const LICENSE_PLATE_PATTERN = /^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/;
const CHASSIS_PATTERN = /^[A-HJ-NPR-Z0-9]{17}$/;
const RENAVAM_LENGTH = 11;
const RENAVAM_WEIGHTS = [3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

export const MIN_VEHICLE_YEAR = 1950;

export function normalizeLicensePlate(value: string): string {
  return value.replace(/[^a-z0-9]/gi, '').toUpperCase();
}

export function normalizeChassis(value: string): string {
  return value.replace(/\s/g, '').toUpperCase();
}

export function normalizeRenavam(value: string): string {
  return value.replace(/\D/g, '').padStart(RENAVAM_LENGTH, '0');
}

export function isValidLicensePlate(normalizedPlate: string): boolean {
  return LICENSE_PLATE_PATTERN.test(normalizedPlate);
}

export function isValidChassis(normalizedChassis: string): boolean {
  return CHASSIS_PATTERN.test(normalizedChassis);
}

export function isValidRenavam(normalizedRenavam: string): boolean {
  if (!/^\d{11}$/.test(normalizedRenavam)) {
    return false;
  }

  const digits = normalizedRenavam.split('').map(Number);
  const checkDigit = digits[RENAVAM_LENGTH - 1];
  const weightedSum = RENAVAM_WEIGHTS.reduce(
    (sum, weight, index) => sum + digits[index] * weight,
    0,
  );
  const expected = ((weightedSum * 10) % 11) % 10;

  return expected === checkDigit;
}

export function isValidVehicleYear(
  year: number,
  currentYear = new Date().getFullYear(),
): boolean {
  return (
    Number.isInteger(year) &&
    year >= MIN_VEHICLE_YEAR &&
    year <= currentYear + 1
  );
}
