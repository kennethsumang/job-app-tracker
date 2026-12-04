import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import { APIError } from 'better-auth/api';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  constructor(private readonly httpAdapterHost: HttpAdapterHost) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const { httpAdapter } = this.httpAdapterHost;
    const ctx = host.switchToHttp();

    let httpStatus = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    let details: unknown;

    console.error('Encountered exception:', exception);
    if (exception instanceof HttpException) {
      httpStatus = exception.getStatus();
      const response = exception.getResponse();

      if (typeof response === 'string') {
        message = response;
      } else if (typeof response === 'object' && response !== null) {
        const resp = response as Record<string, unknown>;
        message = (resp.message as string) || exception.message;
        if (Array.isArray(resp.message)) {
          details = resp.message.map((msg: string) => {
            // Parse class-validator error messages (e.g. "email must be an email")
            const match = msg.match(/^(\w+)\s+(.+)$/);
            if (match) {
              return { field: match[1], message: match[2] };
            }
            return { field: 'unknown', message: msg };
          });
          message = 'Validation failed';
        }
      }
    } else if (exception instanceof APIError) {
      httpStatus = exception.statusCode;
      message = exception.body?.message || exception.message;
    }

    const responseBody = {
      error: {
        code: httpStatus,
        message,
        ...(details ? { details } : {}),
      },
      meta: {
        timestamp: new Date().toISOString(),
      },
    };

    httpAdapter.reply(ctx.getResponse(), responseBody, httpStatus);
  }
}
