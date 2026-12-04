import { EventEmitter } from 'events';
import { NextFunction, Request, Response } from 'express';
import { RecordRequestAuditUseCase } from '../application/use-cases/record-request-audit.use-case';
import { AuditMiddleware } from './audit.middleware';

describe('AuditMiddleware', () => {
  const execute = jest.fn();
  const middleware = new AuditMiddleware({
    execute,
  } as unknown as RecordRequestAuditUseCase);

  const buildRequest = (path: string) =>
    ({
      originalUrl: `${path}?page=1`,
      method: 'GET',
      query: { page: '1' },
      body: {},
      ip: '10.0.0.1',
      user: { id: 3, nickname: 'aivacol', extra: 'ignored' },
      get: () => 'jest-agent',
    }) as unknown as Request;

  const buildResponse = () =>
    Object.assign(new EventEmitter(), {
      statusCode: 201,
    }) as unknown as Response;

  beforeEach(() => {
    jest.resetAllMocks();
    execute.mockResolvedValue(undefined);
  });

  it('records the request once the response finishes', () => {
    const next = jest.fn() as NextFunction;
    const response = buildResponse();

    middleware.use(buildRequest('/vehicles'), response, next);
    expect(next).toHaveBeenCalled();
    expect(execute).not.toHaveBeenCalled();

    response.emit('finish');

    const command = execute.mock.calls[0][0];
    expect(command).toMatchObject({
      method: 'GET',
      path: '/vehicles',
      query: { page: '1' },
      statusCode: 201,
      user: { id: 3, nickname: 'aivacol' },
      ip: '10.0.0.1',
      userAgent: 'jest-agent',
    });
    expect(command.durationMs).toBeGreaterThanOrEqual(0);
  });

  it('does not record health checks', () => {
    const next = jest.fn() as NextFunction;
    const response = buildResponse();

    middleware.use(buildRequest('/health'), response, next);
    response.emit('finish');

    expect(next).toHaveBeenCalled();
    expect(execute).not.toHaveBeenCalled();
  });

  it('never fails the response when publishing fails', async () => {
    execute.mockRejectedValue(new Error('broker down'));
    const response = buildResponse();

    middleware.use(buildRequest('/vehicles'), response, jest.fn());

    expect(() => response.emit('finish')).not.toThrow();
    await new Promise(process.nextTick);
  });
});
