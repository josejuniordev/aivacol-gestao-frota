import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';
import { AuditedUser } from '../domain/audit-event';
import { RecordRequestAuditCommand } from '../application/commands/record-request-audit.command';
import { RecordRequestAuditUseCase } from '../application/use-cases/record-request-audit.use-case';

const IGNORED_PATHS = ['/health'];

@Injectable()
export class AuditMiddleware implements NestMiddleware {
  private readonly logger = new Logger(AuditMiddleware.name);

  constructor(private readonly recordRequestAudit: RecordRequestAuditUseCase) {}

  use(request: Request, response: Response, next: NextFunction) {
    const path = request.originalUrl.split('?')[0];
    if (IGNORED_PATHS.includes(path)) {
      return next();
    }

    const startedAt = Date.now();
    response.on('finish', () => {
      const user = request.user as AuditedUser | undefined;
      const command = new RecordRequestAuditCommand(
        new Date(startedAt),
        request.method,
        path,
        request.query as Record<string, unknown>,
        request.body,
        response.statusCode,
        Date.now() - startedAt,
        user && { id: user.id, nickname: user.nickname },
        request.ip,
        request.get('user-agent'),
      );

      this.recordRequestAudit.execute(command).catch((error: Error) => {
        this.logger.warn(`Audit event was not published: ${error.message}`);
      });
    });

    next();
  }
}
