import { ArgumentsHost, BadRequestException, HttpStatus } from '@nestjs/common';
import type { HttpAdapterHost } from '@nestjs/core';
import { APIError } from 'better-auth/api';
import { HttpExceptionFilter } from './http-exception.filter';

describe('HttpExceptionFilter', () => {
  let filter: HttpExceptionFilter;
  let replyMock: jest.Mock;
  let host: ArgumentsHost;
  const mockResponse = {};

  beforeEach(() => {
    replyMock = jest.fn();
    const httpAdapterHost = {
      httpAdapter: { reply: replyMock },
    } as unknown as HttpAdapterHost;

    filter = new HttpExceptionFilter(httpAdapterHost);
    host = {
      switchToHttp: () => ({
        getResponse: () => mockResponse,
      }),
    } as unknown as ArgumentsHost;

    jest.spyOn(console, 'error').mockImplementation(() => {});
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
  });

  it('maps NestJS HttpException with validation errors', () => {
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
  });

  it('maps unknown errors to 500 Internal server error', () => {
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
  });
});
