import {
  isValidChassis,
  isValidLicensePlate,
  isValidRenavam,
  isValidVehicleYear,
  normalizeChassis,
  normalizeLicensePlate,
  normalizeRenavam,
} from './vehicle-identifiers';

describe('vehicle identifiers', () => {
  describe('license plate', () => {
    it.each(['ABC1234', 'ABC1D23'])('accepts %s', (plate) => {
      expect(isValidLicensePlate(plate)).toBe(true);
    });

    it.each(['AB12345', 'ABCD123', 'ABC12', 'ABC1D234', '1BC1D23', ''])(
      'rejects %s',
      (plate) => {
        expect(isValidLicensePlate(plate)).toBe(false);
      },
    );

    it('normalizes case, spaces and hyphens', () => {
      expect(normalizeLicensePlate(' abc-1d23 ')).toBe('ABC1D23');
    });
  });

  describe('chassis', () => {
    it('accepts 17 valid characters', () => {
      expect(isValidChassis('9BGKS48U0RG123456')).toBe(true);
    });

    it.each([
      '9BGKS48U0RG12345',
      '9BGKS48U0RG1234567',
      '9BGKS48I0RG123456',
      '9BGKS48O0RG123456',
      '9BGKS48Q0RG123456',
    ])('rejects %s', (chassis) => {
      expect(isValidChassis(chassis)).toBe(false);
    });

    it('normalizes case and spaces', () => {
      expect(normalizeChassis(' 9bgks48u0rg 123456 ')).toBe(
        '9BGKS48U0RG123456',
      );
    });
  });

  describe('renavam', () => {
    it.each(['12345678900', '98765432103', '00639884962'])(
      'accepts %s',
      (renavam) => {
        expect(isValidRenavam(renavam)).toBe(true);
      },
    );

    it.each(['12345678901', '1234567890', 'abcdefghijk', ''])(
      'rejects %s',
      (renavam) => {
        expect(isValidRenavam(renavam)).toBe(false);
      },
    );

    it('pads legacy 9 digit renavams and removes separators', () => {
      expect(normalizeRenavam('639884962')).toBe('00639884962');
      expect(normalizeRenavam('1234567890-0')).toBe('12345678900');
    });
  });

  describe('year', () => {
    it('accepts years between 1950 and next year', () => {
      expect(isValidVehicleYear(1950, 2026)).toBe(true);
      expect(isValidVehicleYear(2027, 2026)).toBe(true);
    });

    it.each([1949, 2028, 2020.5, Number.NaN])('rejects %s', (year) => {
      expect(isValidVehicleYear(year, 2026)).toBe(false);
    });
  });
});
