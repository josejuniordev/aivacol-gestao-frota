const SENSITIVE_KEY_PATTERN = /pass(word)?|secret|token|authorization/i;
const REDACTED = '[REDACTED]';

export function redactSensitiveData(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(redactSensitiveData);
  }
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, entry]) => [
        key,
        SENSITIVE_KEY_PATTERN.test(key) ? REDACTED : redactSensitiveData(entry),
      ]),
    );
  }
  return value;
}
