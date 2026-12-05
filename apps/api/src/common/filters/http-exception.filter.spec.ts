import {
  ArgumentsHost,
  BadRequestException,
  HttpStatus,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import type { HttpAdapterHost } from '@nestjs/core';
import { APIError } from 'better-auth/api';
import { DrizzleQueryError } from 'drizzle-orm';
import { DatabaseError } from 'pg';
import { HttpExceptionFilter } from './http-exception.filter';

describe('HttpExceptionFilter', () => {
  let filter: HttpExceptionFilter;
  let replyMock: jest.Mock;
  let host: ArgumentsHost;
  let consoleErrorSpy: jest.SpyInstance;
  let loggerErrorSpy: jest.SpyInstance;
  let loggerWarnSpy: jest.SpyInstance;
  const mockResponse = {};
  const mockRequest = {
    method: 'POST',
    url: '/api/job-applications?search=secret-token',
  };

  beforeEach(() => {
    replyMock = jest.fn();
    const httpAdapterHost = {
      httpAdapter: { reply: replyMock },
    } as unknown as HttpAdapterHost;

    filter = new HttpExceptionFilter(httpAdapterHost);
    host = {
      switchToHttp: () => ({
        getRequest: () => mockRequest,
        getResponse: () => mockResponse,
      }),
    } as unknown as ArgumentsHost;

    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    loggerErrorSpy = jest.spyOn(Logger.prototype, 'error').mockImplementation(() => {});
    loggerWarnSpy = jest.spyOn(Logger.prototype, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('maps Better Auth APIError (INVALID_PASSWORD) to its HTTP status and message', () => {
    const error = new APIError('BAD_REQUEST', {
      code: 'INVALID_PASSWORD',
      message: 'Invalid password',
    });

    filter.catch(error, host);

    expect(replyMock).toHaveBeenCalledWith(
      mockResponse,
      expect.objectContaining({
        error: {
          code: HttpStatus.BAD_REQUEST,
          message: 'Invalid password',
        },
        meta: { timestamp: expect.any(String) },
      }),
      HttpStatus.BAD_REQUEST,
    );
    expect(consoleErrorSpy).not.toHaveBeenCalled();
    expect(loggerErrorSpy).not.toHaveBeenCalled();
    expect(loggerWarnSpy).toHaveBeenCalledTimes(1);
    const logged = JSON.parse(loggerWarnSpy.mock.calls[0][0] as string);
    expect(logged).toEqual(
      expect.objectContaining({
        method: 'POST',
        path: '/api/job-applications',
        statusCode: HttpStatus.BAD_REQUEST,
        errorName: 'APIError',
        errorCode: 'INVALID_PASSWORD',
        message: 'Invalid password',
      }),
    );
    expect(loggerWarnSpy.mock.calls[0]).toHaveLength(1);
  });

  it('maps Better Auth APIError (SESSION_EXPIRED) to 400 instead of 500', () => {
    const error = new APIError('BAD_REQUEST', {
      code: 'SESSION_EXPIRED',
      message: 'Session expired. Re-authenticate to perform this action.',
    });

    filter.catch(error, host);

    expect(replyMock).toHaveBeenCalledWith(
      mockResponse,
      expect.objectContaining({
        error: {
          code: HttpStatus.BAD_REQUEST,
          message: 'Session expired. Re-authenticate to perform this action.',
        },
      }),
      HttpStatus.BAD_REQUEST,
    );
    expect(consoleErrorSpy).not.toHaveBeenCalled();
    expect(loggerErrorSpy).not.toHaveBeenCalled();
    expect(loggerWarnSpy).toHaveBeenCalledTimes(1);
  });

  it('masks internal message for 5xx Better Auth APIError and logs via Logger.error with stack', () => {
    const error = new APIError('INTERNAL_SERVER_ERROR', {
      code: 'INTERNAL_DB_FAILURE',
      message: 'Sensitive upstream database connection error',
    });

    filter.catch(error, host);

    expect(replyMock).toHaveBeenCalledWith(
      mockResponse,
      expect.objectContaining({
        error: {
          code: HttpStatus.INTERNAL_SERVER_ERROR,
          message: 'Internal server error',
        },
      }),
      HttpStatus.INTERNAL_SERVER_ERROR,
    );
    expect(consoleErrorSpy).not.toHaveBeenCalled();
    expect(loggerWarnSpy).not.toHaveBeenCalled();
    expect(loggerErrorSpy).toHaveBeenCalledTimes(1);
    expect(loggerErrorSpy.mock.calls[0][1]).toBe(error.stack);
  });

  it('maps NestJS HttpException with validation errors and logs at warn without stack trace', () => {
    const error = new BadRequestException(['password should not be empty']);

    filter.catch(error, host);

    expect(replyMock).toHaveBeenCalledWith(
      mockResponse,
      expect.objectContaining({
        error: {
          code: HttpStatus.BAD_REQUEST,
          message: 'Validation failed',
          details: [{ field: 'password', message: 'should not be empty' }],
        },
      }),
      HttpStatus.BAD_REQUEST,
    );
    expect(consoleErrorSpy).not.toHaveBeenCalled();
    expect(loggerErrorSpy).not.toHaveBeenCalled();
    expect(loggerWarnSpy).toHaveBeenCalledTimes(1);
    expect(loggerWarnSpy.mock.calls[0]).toHaveLength(1);
  });

  it('logs 401 and 404 HttpExceptions at warn level without stack trace and strips query strings', () => {
    filter.catch(new UnauthorizedException('Unauthorized'), host);
    filter.catch(new NotFoundException('Application not found'), host);

    expect(consoleErrorSpy).not.toHaveBeenCalled();
    expect(loggerErrorSpy).not.toHaveBeenCalled();
    expect(loggerWarnSpy).toHaveBeenCalledTimes(2);

    const firstLog = JSON.parse(loggerWarnSpy.mock.calls[0][0] as string);
    expect(firstLog).toEqual({
      method: 'POST',
      path: '/api/job-applications',
      statusCode: HttpStatus.UNAUTHORIZED,
      errorName: 'UnauthorizedException',
      message: 'Unauthorized',
    });
    expect(loggerWarnSpy.mock.calls[0][0]).not.toContain('secret-token');

    const secondLog = JSON.parse(loggerWarnSpy.mock.calls[1][0] as string);
    expect(secondLog).toEqual({
      method: 'POST',
      path: '/api/job-applications',
      statusCode: HttpStatus.NOT_FOUND,
      errorName: 'NotFoundException',
      message: 'Application not found',
    });
  });

  it('redacts SQL, bound params, and pg detail from DrizzleQueryError logs and stack traces', () => {
    const pgError = new DatabaseError('duplicate key value violates unique constraint "users_email_key"', 100, 'error');
    pgError.code = '23505';
    pgError.detail = 'Key (email)=(alice@example.com) already exists.';
    pgError.table = 'users';
    pgError.constraint = 'users_email_key';
    pgError.where = 'PL/pgSQL function check_recruiter(recruiter@corp.com)';

    const drizzleError = new DrizzleQueryError(
      'insert into "job_applications" ("email", "notes", "recruiter_name") values ($1, $2, $3)',
      ['alice@example.com', 'Confidential interview notes', 'Bob Recruiter'],
      pgError,
    );

    filter.catch(drizzleError, host);

    expect(replyMock).toHaveBeenCalledWith(
      mockResponse,
      expect.objectContaining({
        error: {
          code: HttpStatus.INTERNAL_SERVER_ERROR,
          message: 'Internal server error',
        },
      }),
      HttpStatus.INTERNAL_SERVER_ERROR,
    );
    expect(consoleErrorSpy).not.toHaveBeenCalled();
    expect(loggerWarnSpy).not.toHaveBeenCalled();
    expect(loggerErrorSpy).toHaveBeenCalledTimes(1);

    const [logPayload, stackArg] = loggerErrorSpy.mock.calls[0] as [string, string];
    const parsed = JSON.parse(logPayload);
    expect(parsed).toEqual({
      method: 'POST',
      path: '/api/job-applications',
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      errorName: 'DrizzleQueryError',
      message: 'Database query failed',
      pgCode: '23505',
      table: 'users',
      constraint: 'users_email_key',
    });

    const combinedLogOutput = `${logPayload}\n${stackArg ?? ''}`;
    expect(combinedLogOutput).not.toContain('insert into');
    expect(combinedLogOutput).not.toContain('alice@example.com');
    expect(combinedLogOutput).not.toContain('Confidential interview notes');
    expect(combinedLogOutput).not.toContain('Bob Recruiter');
    expect(combinedLogOutput).not.toContain('recruiter@corp.com');
    expect(combinedLogOutput).not.toContain('Key (email)=');
    expect(stackArg).toContain('DrizzleQueryError: Database query failed');
    expect(stackArg).toContain('at ');
  });

  it('redacts detail and where from raw pg DatabaseError logs and stack traces', () => {
    const pgError = new DatabaseError('duplicate key value violates unique constraint "users_email_key"', 100, 'error');
    pgError.code = '23505';
    pgError.detail = 'Key (email)=(jane@example.com) already exists.';
    pgError.table = 'users';
    pgError.constraint = 'users_email_key';
    pgError.where = 'SQL statement with jane@example.com';

    filter.catch(pgError, host);

    expect(replyMock).toHaveBeenCalledWith(
      mockResponse,
      expect.objectContaining({
        error: {
          code: HttpStatus.INTERNAL_SERVER_ERROR,
          message: 'Internal server error',
        },
      }),
      HttpStatus.INTERNAL_SERVER_ERROR,
    );
    expect(consoleErrorSpy).not.toHaveBeenCalled();
    expect(loggerErrorSpy).toHaveBeenCalledTimes(1);

    const [logPayload, stackArg] = loggerErrorSpy.mock.calls[0] as [string, string];
    const parsed = JSON.parse(logPayload);
    expect(parsed).toEqual({
      method: 'POST',
      path: '/api/job-applications',
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      errorName: 'DatabaseError',
      message: 'Database error',
      pgCode: '23505',
      table: 'users',
      constraint: 'users_email_key',
    });

    const combinedLogOutput = `${logPayload}\n${stackArg ?? ''}`;
    expect(combinedLogOutput).not.toContain('jane@example.com');
    expect(combinedLogOutput).not.toContain('Key (email)=');
    expect(stackArg).toContain('DatabaseError: Database error');
    expect(stackArg).toContain('at ');
  });

  it('maps unknown errors to 500 Internal server error and logs via Logger.error with stack', () => {
    filter.catch(new Error('unexpected crash'), host);

    expect(replyMock).toHaveBeenCalledWith(
      mockResponse,
      expect.objectContaining({
        error: {
          code: HttpStatus.INTERNAL_SERVER_ERROR,
          message: 'Internal server error',
        },
      }),
      HttpStatus.INTERNAL_SERVER_ERROR,
    );
    expect(consoleErrorSpy).not.toHaveBeenCalled();
    expect(loggerWarnSpy).not.toHaveBeenCalled();
    expect(loggerErrorSpy).toHaveBeenCalledTimes(1);

    const [logPayload, stackArg] = loggerErrorSpy.mock.calls[0] as [string, string];
    expect(JSON.parse(logPayload)).toEqual({
      method: 'POST',
      path: '/api/job-applications',
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      errorName: 'Error',
      message: 'unexpected crash',
    });
    expect(stackArg).toContain('at ');
  });

  it('handles non-Error thrown values and missing request context gracefully', () => {
    const minimalHost = {
      switchToHttp: () => ({
        getResponse: () => mockResponse,
      }),
    } as unknown as ArgumentsHost;

    filter.catch('raw string failure', minimalHost);

    expect(replyMock).toHaveBeenCalledWith(
      mockResponse,
      expect.objectContaining({
        error: {
          code: HttpStatus.INTERNAL_SERVER_ERROR,
          message: 'Internal server error',
        },
      }),
      HttpStatus.INTERNAL_SERVER_ERROR,
    );
    expect(consoleErrorSpy).not.toHaveBeenCalled();
    expect(loggerErrorSpy).toHaveBeenCalledTimes(1);
    const [logPayload, stackArg] = loggerErrorSpy.mock.calls[0] as [string, string | undefined];
    expect(JSON.parse(logPayload)).toEqual({
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      errorName: 'string',
      message: 'Non-Error exception thrown',
    });
    expect(stackArg).toBeUndefined();
  });
});
