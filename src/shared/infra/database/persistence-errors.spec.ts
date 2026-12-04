import { BusinessRuleError, ConflictError } from '../../domain/errors';
import {
  translatePersistenceError,
  withTranslatedErrors,
} from './persistence-errors';

const sqlServerError = (number: number, message: string) =>
  Object.assign(new Error('query failed'), {
    driverError: { number, message },
  });

describe('translatePersistenceError', () => {
  const messages = {
    UQ_vehicles_license_plate: 'License plate is already registered',
    FK_models_brand: 'Brand is referenced',
  };

  it('translates a unique key violation into a conflict with the mapped message', () => {
    const error = sqlServerError(
      2627,
      "Violation of UNIQUE KEY constraint 'UQ_vehicles_license_plate'. Cannot insert duplicate key.",
    );

    const result = translatePersistenceError(error, messages);

    expect(result).toBeInstanceOf(ConflictError);
    expect((result as Error).message).toBe(
      'License plate is already registered',
    );
  });

  it('translates a unique index violation', () => {
    const error = sqlServerError(
      2601,
      "Cannot insert duplicate key row in object 'dbo.x' with unique index 'IX_unknown'.",
    );

    const result = translatePersistenceError(error, messages);

    expect(result).toBeInstanceOf(ConflictError);
    expect((result as Error).message).toBe(
      'A record with the same unique value already exists',
    );
  });

  it('translates a foreign key violation on delete into a conflict', () => {
    const error = sqlServerError(
      547,
      'The DELETE statement conflicted with the REFERENCE constraint "FK_models_brand".',
    );

    const result = translatePersistenceError(error, messages);

    expect(result).toBeInstanceOf(ConflictError);
    expect((result as Error).message).toBe('Brand is referenced');
  });

  it('translates a foreign key violation on write into a business rule error', () => {
    const error = sqlServerError(
      547,
      'The INSERT statement conflicted with the FOREIGN KEY constraint "FK_unmapped".',
    );

    const result = translatePersistenceError(error, messages);

    expect(result).toBeInstanceOf(BusinessRuleError);
    expect((result as Error).message).toBe(
      'A referenced record does not exist',
    );
  });

  it('keeps unrelated errors untouched', () => {
    const timeout = sqlServerError(-2, 'Timeout');
    const plain = new Error('boom');

    expect(translatePersistenceError(timeout)).toBe(timeout);
    expect(translatePersistenceError(plain)).toBe(plain);
    expect(translatePersistenceError(undefined)).toBeUndefined();
  });
});

describe('withTranslatedErrors', () => {
  it('returns the value of a successful operation', async () => {
    await expect(withTranslatedErrors(async () => 42, {})).resolves.toBe(42);
  });

  it('rethrows persistence failures as domain errors', async () => {
    const failing = async () => {
      throw sqlServerError(2627, "Violation of UNIQUE KEY constraint 'UQ_x'.");
    };

    await expect(withTranslatedErrors(failing, {})).rejects.toBeInstanceOf(
      ConflictError,
    );
  });
});
