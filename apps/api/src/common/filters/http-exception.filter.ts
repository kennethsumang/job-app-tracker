import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import { APIError } from 'better-auth/api';
import { DrizzleQueryError } from 'drizzle-orm';
import { DatabaseError } from 'pg';

interface RequestContext {
  method?: string;
  path?: string;
}

interface SafePgMetadata {
  pgCode?: string;
  table?: string;
  constraint?: string;
}

interface DescribedException {
  errorName: string;
  message: string;
  extraMetadata?: Record<string, unknown>;
  stack?: string;
}

function isValidHttpErrorStatus(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 400 && value <= 599;
}

function resolveApiErrorStatus(error: APIError): number {
  if (isValidHttpErrorStatus(error.statusCode)) {
    return error.statusCode;
  }
  if (isValidHttpErrorStatus(error.status)) {
    return error.status;
  }
  return HttpStatus.INTERNAL_SERVER_ERROR;
}

function isDrizzleQueryError(exception: unknown): exception is DrizzleQueryError {
  return (
    exception instanceof DrizzleQueryError ||
    (exception instanceof Error && 'query' in exception && 'params' in exception)
  );
}

function extractPgMetadata(error: unknown): SafePgMetadata {
  if (!(error instanceof DatabaseError)) {
    return {};
  }

  return {
    ...(error.code ? { pgCode: error.code } : {}),
    ...(error.table ? { table: error.table } : {}),
    ...(error.constraint ? { constraint: error.constraint } : {}),
  };
}

function sanitizeStack(stack: string | undefined, errorName: string, safeMessage: string): string | undefined {
  if (!stack) {
    return undefined;
  }

  const lines = stack.split('\n');
  const firstFrameIndex = lines.findIndex((line) => /^\s+at\s/.test(line));
  if (firstFrameIndex === -1) {
    return `${errorName}: ${safeMessage}`;
  }

  return `${errorName}: ${safeMessage}\n${lines.slice(firstFrameIndex).join('\n')}`;
}

function describeDatabaseException(
  exception: DrizzleQueryError | DatabaseError,
  isServerError: boolean,
): DescribedException {
  const isDrizzle = isDrizzleQueryError(exception);
  const errorName = isDrizzle ? 'DrizzleQueryError' : 'DatabaseError';
  const message = isDrizzle ? 'Database query failed' : 'Database error';
  const pgSource = isDrizzle ? exception.cause : exception;

  return {
    errorName,
    message,
    extraMetadata: { ...extractPgMetadata(pgSource) },
    stack: isServerError ? sanitizeStack(exception.stack, errorName, message) : undefined,
  };
}

function describeApiError(exception: APIError, isServerError: boolean): DescribedException {
  return {
    errorName: 'APIError',
    message: exception.body?.message || exception.message,
    extraMetadata: typeof exception.body?.code === 'string' ? { errorCode: exception.body.code } : undefined,
    stack: isServerError ? exception.stack : undefined,
  };
}

function describeException(exception: unknown, resolvedMessage: string, isServerError: boolean): DescribedException {
  if (isDrizzleQueryError(exception) || exception instanceof DatabaseError) {
    return describeDatabaseException(exception, isServerError);
  }

  if (exception instanceof APIError) {
    return describeApiError(exception, isServerError);
  }

  if (exception instanceof HttpException) {
    return {
      errorName: exception.name,
      message: resolvedMessage,
      stack: isServerError ? exception.stack : undefined,
    };
  }

  if (exception instanceof Error) {
    return {
      errorName: exception.name || 'Error',
      message: exception.message,
      extraMetadata: 'cause' in exception ? { ...extractPgMetadata(exception.cause) } : undefined,
      stack: isServerError ? exception.stack : undefined,
    };
  }

  return {
    errorName: typeof exception,
    message: 'Non-Error exception thrown',
  };
}

function extractRequestContext(ctx: ReturnType<ArgumentsHost['switchToHttp']>): RequestContext {
  const request =
    typeof ctx.getRequest === 'function'
      ? (ctx.getRequest<{ method?: string; path?: string; url?: string }>() ?? undefined)
      : undefined;

  const method = typeof request?.method === 'string' ? request.method : undefined;
  const rawPath =
    typeof request?.path === 'string'
      ? request.path
      : typeof request?.url === 'string'
        ? request.url.split('?')[0]
        : undefined;

  return {
    ...(method ? { method } : {}),
    ...(rawPath ? { path: rawPath } : {}),
  };
}

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  constructor(private readonly httpAdapterHost: HttpAdapterHost) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const { httpAdapter } = this.httpAdapterHost;
    const ctx = host.switchToHttp();

    let httpStatus = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    let details: unknown;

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
      httpStatus = resolveApiErrorStatus(exception);
      if (httpStatus < HttpStatus.INTERNAL_SERVER_ERROR) {
        message = exception.body?.message || exception.message;
      }
    }

    this.logException(exception, httpStatus, message, extractRequestContext(ctx));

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

  private logException(
    exception: unknown,
    httpStatus: number,
    resolvedMessage: string,
    requestContext: RequestContext,
  ): void {
    const isServerError = httpStatus >= HttpStatus.INTERNAL_SERVER_ERROR;
    const described = describeException(exception, resolvedMessage, isServerError);

    const logPayload = JSON.stringify({
      ...requestContext,
      statusCode: httpStatus,
      errorName: described.errorName,
      message: described.message,
      ...described.extraMetadata,
    });

    if (isServerError) {
      if (described.stack) {
        this.logger.error(logPayload, described.stack);
      } else {
        this.logger.error(logPayload);
      }
    } else {
      this.logger.warn(logPayload);
    }
  }
}
