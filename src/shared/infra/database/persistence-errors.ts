import { BusinessRuleError, ConflictError } from '../../domain/errors';

export type ConstraintMessages = Record<string, string>;

const UNIQUE_VIOLATION_CODES = [2627, 2601];
const FOREIGN_KEY_VIOLATION_CODE = 547;
const CONSTRAINT_NAME_PATTERN = /(?:constraint|index) ['"]([^'"]+)['"]/i;

interface SqlServerDriverError {
  number?: number;
  message?: string;
}

export function translatePersistenceError(
  error: unknown,
  messages: ConstraintMessages = {},
): unknown {
  const driverError = (error as { driverError?: SqlServerDriverError })
    ?.driverError;
  if (!driverError?.number) {
    return error;
  }

  const description = driverError.message ?? '';
  const constraint = CONSTRAINT_NAME_PATTERN.exec(description)?.[1] ?? '';

  if (UNIQUE_VIOLATION_CODES.includes(driverError.number)) {
    return new ConflictError(
      messages[constraint] ??
        'A record with the same unique value already exists',
    );
  }

  if (driverError.number === FOREIGN_KEY_VIOLATION_CODE) {
    if (/DELETE statement/i.test(description)) {
      return new ConflictError(
        messages[constraint] ?? 'The record is referenced by other records',
      );
    }
    return new BusinessRuleError(
      messages[constraint] ?? 'A referenced record does not exist',
    );
  }

  return error;
}

export async function withTranslatedErrors<T>(
  operation: () => Promise<T>,
  messages: ConstraintMessages,
): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    throw translatePersistenceError(error, messages);
  }
}
