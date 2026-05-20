import { Injectable, NestMiddleware, Logger } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  private readonly logger = new Logger('HTTP');

  use(req: Request, res: Response, next: NextFunction): void {
    const { method, url } = req;
    const startTime = Date.now();
    const traceId = (req.headers['x-trace-id'] as string) ?? uuidv4();

    req.headers['x-trace-id'] = traceId;
    res.setHeader('X-Trace-Id', traceId);

    res.on('finish', () => {
      const duration = Date.now() - startTime;
      const { statusCode } = res;
      this.logger.log(
        `${method} ${url} ${statusCode} - ${duration}ms [traceId: ${traceId}]`,
      );
    });

    next();
  }
}
