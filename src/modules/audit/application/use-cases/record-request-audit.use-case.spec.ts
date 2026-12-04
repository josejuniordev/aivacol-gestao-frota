import { AuditEventPublisher } from '../../domain/audit-event.publisher';
import { RecordRequestAuditCommand } from '../commands/record-request-audit.command';
import { RecordRequestAuditUseCase } from './record-request-audit.use-case';

describe('RecordRequestAuditUseCase', () => {
  const publisher: jest.Mocked<AuditEventPublisher> = { publish: jest.fn() };
  const useCase = new RecordRequestAuditUseCase(publisher);

  beforeEach(() => jest.resetAllMocks());

  it('publishes the event with the redacted payload', async () => {
    await useCase.execute(
      new RecordRequestAuditCommand(
        new Date('2026-01-01T10:00:00Z'),
        'POST',
        '/auth/login',
        { token: 'abc', page: '1' },
        { nickname: 'aivacol', password: 'secret' },
        200,
        12,
        { id: 1, nickname: 'aivacol' },
        '127.0.0.1',
        'jest',
      ),
    );

    expect(publisher.publish).toHaveBeenCalledWith({
      occurredAt: '2026-01-01T10:00:00.000Z',
      method: 'POST',
      path: '/auth/login',
      query: { token: '[REDACTED]', page: '1' },
      body: { nickname: 'aivacol', password: '[REDACTED]' },
      statusCode: 200,
      durationMs: 12,
      user: { id: 1, nickname: 'aivacol' },
      ip: '127.0.0.1',
      userAgent: 'jest',
    });
  });

  it('propagates publisher failures to the caller', async () => {
    publisher.publish.mockRejectedValue(new Error('broker down'));

    await expect(
      useCase.execute(
        new RecordRequestAuditCommand(
          new Date(),
          'GET',
          '/',
          {},
          undefined,
          200,
          1,
        ),
      ),
    ).rejects.toThrow('broker down');
  });
});
