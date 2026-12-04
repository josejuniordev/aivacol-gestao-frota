export abstract class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

export class NotFoundError extends DomainError {
  constructor(resource: string, identifier: string | number) {
    super(`${resource} '${identifier}' not found`);
  }
}

export class ConflictError extends DomainError {}

export class BusinessRuleError extends DomainError {}

export class InvalidCredentialsError extends DomainError {
  constructor() {
    super('Invalid credentials');
  }
}
