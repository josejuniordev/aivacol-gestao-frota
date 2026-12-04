import { isValidRenavam } from '../../src/modules/vehicles/domain/vehicle-identifiers';

const LETTERS = 'ABCDEFGHJKLMNPRSTUVWXYZ';
const VIN_CHARACTERS = `${LETTERS}0123456789`;

const pick = (characters: string): string =>
  characters[Math.floor(Math.random() * characters.length)];

const randomDigits = (length: number): string =>
  Array.from({ length }, () => pick('0123456789')).join('');

export function randomLicensePlate(): string {
  return `${pick(LETTERS)}${pick(LETTERS)}${pick(LETTERS)}${randomDigits(1)}${pick(LETTERS)}${randomDigits(2)}`;
}

export function randomChassis(): string {
  return Array.from({ length: 17 }, () => pick(VIN_CHARACTERS)).join('');
}

export function randomRenavam(): string {
  const base = randomDigits(10);
  const checkDigit = '0123456789'
    .split('')
    .find((digit) => isValidRenavam(`${base}${digit}`));
  return `${base}${checkDigit}`;
}

export function randomVehiclePayload(modelId: number) {
  return {
    licensePlate: randomLicensePlate(),
    chassis: randomChassis(),
    renavam: randomRenavam(),
    year: 2022,
    modelId,
  };
}
