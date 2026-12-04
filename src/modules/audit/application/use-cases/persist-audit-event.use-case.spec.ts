import { AuditEvent } from '../../domain/audit-event';
import { AuditLogRepository } from '../../domain/audit-log.repository';
import { PersistAuditEventCommand } from '../commands/persist-audit-event.command';
import { PersistAuditEventUseCase } from './persist-audit-event.use-case';

describe('PersistAuditEventUseCase', () => {
  const auditLogs: jest.Mocked<AuditLogRepository> = { save: jest.fn() };
  const useCase = new PersistAuditEventUseCase(auditLogs);

  const event: AuditEvent = {
    occurredAt: '2026-01-01T10:00:00.000Z',
    method: 'GET',
    path: '/vehicles',
    query: {},
    statusCode: 200,
    durationMs: 5,
  };

  beforeEach(() => jest.resetAllMocks());

  it('saves the event in the audit log', async () => {
    await useCase.execute(new PersistAuditEventCommand(event));

    expect(auditLogs.save).toHaveBeenCalledWith(event);
  });

  it('propagates storage failures', async () => {
    auditLogs.save.mockRejectedValue(new Error('mongo down'));

    await expect(
      useCase.execute(new PersistAuditEventCommand(event)),
    ).rejects.toThrow('mongo down');
  });
});
