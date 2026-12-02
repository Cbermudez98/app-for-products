import { ArgumentsHost, ForbiddenException, Logger } from '@nestjs/common';
import type { Request, Response } from 'express';
import {
  PaymentGatewayRefusedError,
  PaymentNotFoundError,
  PaymentRejectedError,
  PaymentResultUnknownError,
} from '@modules/payments/domain/errors/payment.errors';
import { ProductOutOfStockError } from '@modules/products/domain/errors/product.errors';
import { UnexpectedError } from '@modules/shared/domain/errors/unexpected.error';
import { ValidationError } from '@modules/shared/domain/errors/validation.error';
import { ProblemDetailsFilter } from './problem-details.filter';

describe('ProblemDetailsFilter', () => {
  let filter: ProblemDetailsFilter;
  let response: {
    headersSent: boolean;
    status: jest.Mock;
    setHeader: jest.Mock;
    end: jest.Mock<void, [string?]>;
  };
  let host: ArgumentsHost;
  let logError: jest.SpyInstance;

  const sentText = () => response.end.mock.calls[0][0] ?? '';

  const sentBody = () => JSON.parse(sentText()) as Record<string, unknown>;

  beforeEach(() => {
    filter = new ProblemDetailsFilter();
    response = {
      headersSent: false,
      status: jest.fn().mockReturnThis(),
      setHeader: jest.fn().mockReturnThis(),
      end: jest.fn(),
    };
    const request = { method: 'GET', path: '/api/v1/products/p-1' };
    host = {
      switchToHttp: () => ({
        getRequest: <T>() => request as unknown as T,
        getResponse: <T>() => response as unknown as T,
      }),
    } as unknown as ArgumentsHost;
    logError = jest.spyOn(Logger.prototype, 'error').mockImplementation();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('describes a domain error following RFC 9457', () => {
    filter.catch(new ProductOutOfStockError('p-1'), host);

    expect(response.status).toHaveBeenCalledWith(409);
    expect(response.setHeader).toHaveBeenCalledWith(
      'Content-Type',
      'application/problem+json',
    );
    expect(sentBody()).toEqual({
      type: '/problems/product-out-of-stock',
      title: 'Product out of stock',
      status: 409,
      detail: 'Product p-1 has no units available',
      code: 'product-out-of-stock',
      instance: '/api/v1/products/p-1',
    });
  });

  it('answers 404 when a payment does not exist', () => {
    filter.catch(new PaymentNotFoundError(), host);

    expect(response.status).toHaveBeenCalledWith(404);
  });

  it('answers 422 when the gateway rejects the data', () => {
    filter.catch(new PaymentRejectedError(), host);

    expect(response.status).toHaveBeenCalledWith(422);
  });

  it('answers 502 when the gateway refuses the request', () => {
    filter.catch(new PaymentGatewayRefusedError(), host);

    expect(response.status).toHaveBeenCalledWith(502);
  });

  it('answers 504 when the gateway result is unknown', () => {
    filter.catch(new PaymentResultUnknownError(), host);

    expect(response.status).toHaveBeenCalledWith(504);
  });

  it('lists every invalid field of a validation error', () => {
    const issues = [
      { pointer: '#/name', detail: 'name should not be empty' },
      { pointer: '#/customer/email', detail: 'email must be an email' },
    ];

    filter.catch(new ValidationError(issues), host);

    expect(response.status).toHaveBeenCalledWith(400);
    expect(sentBody()).toMatchObject({
      code: 'validation-error',
      errors: issues,
    });
  });

  it('keeps the status of framework errors', () => {
    filter.catch(new ForbiddenException('No access'), host);

    expect(response.status).toHaveBeenCalledWith(403);
    expect(sentBody()).toMatchObject({
      type: 'about:blank',
      title: 'Forbidden',
      detail: 'No access',
    });
  });

  it('keeps the status of client errors raised by express', () => {
    const tooLarge = Object.assign(new Error('request entity too large'), {
      statusCode: 413,
    });

    filter.catch(tooLarge, host);

    expect(response.status).toHaveBeenCalledWith(413);
  });

  it('hides and logs the cause of an unexpected error', () => {
    filter.catch(new UnexpectedError(new Error('password=secret')), host);

    expect(response.status).toHaveBeenCalledWith(500);
    expect(sentText()).not.toContain('secret');
    expect(logError).toHaveBeenCalledWith(
      'GET /api/v1/products/p-1',
      expect.stringContaining('password=secret'),
    );
  });

  it('hides the details of an unknown error', () => {
    filter.catch(new Error('password=secret'), host);

    expect(response.status).toHaveBeenCalledWith(500);
    expect(sentText()).not.toContain('secret');
  });

  it('does not answer twice when the response was already sent', () => {
    response.headersSent = true;

    filter.catch(new PaymentNotFoundError(), host);

    expect(response.status).not.toHaveBeenCalled();
    expect(response.end).toHaveBeenCalledWith();
  });
});
