import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { DomainException } from '../exceptions/domain.exception';

interface ErrorResponse {
  code: string;
  message: string;
  details: Record<string, unknown>;
  timestamp: string;
  traceId: string;
}

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const traceId =
      (request.headers['x-trace-id'] as string) ?? uuidv4();

    let status: number;
    let errorResponse: ErrorResponse;

    if (exception instanceof DomainException) {
      status = exception.httpStatus;
      errorResponse = {
        code: exception.errorCode,
        message: exception.message,
        details: exception.details ?? {},
        timestamp: new Date().toISOString(),
        traceId,
      };
    } else if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();
      const isValidationError =
        typeof exceptionResponse === 'object' &&
        exceptionResponse !== null &&
        'message' in exceptionResponse &&
        Array.isArray((exceptionResponse as Record<string, unknown>).message);

      if (isValidationError) {
        errorResponse = {
          code: 'INVALID_REQUEST',
          message: 'Validation failed.',
          details: {
            errors: (exceptionResponse as Record<string, unknown>).message,
          },
          timestamp: new Date().toISOString(),
          traceId,
        };
      } else {
        const message =
          typeof exceptionResponse === 'string'
            ? exceptionResponse
            : typeof exceptionResponse === 'object' &&
                exceptionResponse !== null &&
                'message' in exceptionResponse
              ? String((exceptionResponse as Record<string, unknown>).message)
              : 'An error occurred.';

        errorResponse = {
          code: 'HTTP_ERROR',
          message,
          details: {},
          timestamp: new Date().toISOString(),
          traceId,
        };
      }
    } else {
      this.logger.error(
        `Unexpected error: ${exception instanceof Error ? exception.message : 'Unknown error'}`,
        exception instanceof Error ? exception.stack : undefined,
      );
      status = HttpStatus.INTERNAL_SERVER_ERROR;
      errorResponse = {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'An unexpected error occurred.',
        details: {},
        timestamp: new Date().toISOString(),
        traceId,
      };
    }

    response.status(status).json(errorResponse);
  }
}
