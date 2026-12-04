import {
  ArgumentsHost,
  BadRequestException,
  HttpException,
  Logger,
} from '@nestjs/common';
import {
  BusinessRuleError,
  DomainError,
  ConflictError,
  InvalidCredentialsError,
  NotFoundError,
} from '../../domain/errors';
import { DomainExceptionFilter } from './domain-exception.filter';

function run(exception: unknown) {
  const json = jest.fn();
  const status = jest.fn().mockReturnValue({ json });
  const host = {
    switchToHttp: () => ({
      getResponse: () => ({ status }),
      getRequest: () => ({ url: '/x' }),
    }),
  } as unknown as ArgumentsHost;

  new DomainExceptionFilter().catch(exception, host);
  return { status, body: json.mock.calls[0][0] };
}

describe('DomainExceptionFilter', () => {
  it.each([
    [new NotFoundError('Brand', 1), 404],
    [new ConflictError('duplicated'), 409],
    [new BusinessRuleError('invalid'), 422],
    [new InvalidCredentialsError(), 401],
  ])('maps %p to HTTP %i', (error, expected) => {
    const { status, body } = run(error);
    expect(status).toHaveBeenCalledWith(expected);
    expect(body).toMatchObject({ statusCode: expected, path: '/x' });
  });

  it('treats an unmapped domain error as a bad request', () => {
    class UnmappedError extends DomainError {}

    const { status, body } = run(new UnmappedError('unmapped'));

    expect(status).toHaveBeenCalledWith(400);
    expect(body.message).toBe('unmapped');
  });

  it('keeps a plain string response of HttpException', () => {
    const { status, body } = run(new HttpException('plain failure', 403));

    expect(status).toHaveBeenCalledWith(403);
    expect(body.message).toBe('plain failure');
  });

  it('falls back to the exception message when the response has none', () => {
    const { body } = run(new HttpException({ code: 'X' }, 409));

    expect(body.message).toBe('Http Exception');
  });

  it('keeps the message list of HttpException', () => {
    const { status, body } = run(new BadRequestException(['a must exist']));
    expect(status).toHaveBeenCalledWith(400);
    expect(body.message).toEqual(['a must exist']);
  });

  it('hides details of unexpected errors', () => {
    jest.spyOn(Logger.prototype, 'error').mockImplementation();
    const { status, body } = run(new Error('db password leaked'));
    expect(status).toHaveBeenCalledWith(500);
    expect(body.message).toBe('Internal server error');
  });
});
