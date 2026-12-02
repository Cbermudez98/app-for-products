import { STATUS_CODES } from 'node:http';
import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import {
  DomainError,
  DomainErrorKind,
} from '@modules/shared/domain/errors/domain.error';
import { UnexpectedError } from '@modules/shared/domain/errors/unexpected.error';
import { ValidationError } from '@modules/shared/domain/errors/validation.error';
import { IProblemDetails } from '../interfaces/problem-details';

type Problem = Omit<IProblemDetails, 'instance'>;

const CONTENT_TYPE = 'application/problem+json';

const STATUS_BY_KIND: Record<DomainErrorKind, HttpStatus> = {
  VALIDATION: HttpStatus.BAD_REQUEST,
  NOT_FOUND: HttpStatus.NOT_FOUND,
  CONFLICT: HttpStatus.CONFLICT,
  REJECTED: HttpStatus.UNPROCESSABLE_ENTITY,
  EXTERNAL_FAILURE: HttpStatus.BAD_GATEWAY,
  EXTERNAL_TIMEOUT: HttpStatus.GATEWAY_TIMEOUT,
  UNEXPECTED: HttpStatus.INTERNAL_SERVER_ERROR,
};

@Catch()
export class ProblemDetailsFilter implements ExceptionFilter {
  private readonly logger = new Logger(ProblemDetailsFilter.name);

  catch(error: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const request = http.getRequest<Request>();
    const response = http.getResponse<Response>();
    const problem = this.toProblem(error);

    if (problem.status === 500) {
      this.logger.error(
        `${request.method} ${request.path}`,
        this.describe(error instanceof UnexpectedError ? error.cause : error),
      );
    }
    if (response.headersSent) {
      response.end();
      return;
    }

    const body: IProblemDetails = { ...problem, instance: request.path };
    response
      .status(problem.status)
      .setHeader('Content-Type', CONTENT_TYPE)
      .end(JSON.stringify(body));
  }

  private toProblem(error: unknown): Problem {
    if (error instanceof UnexpectedError) {
      return this.fromHttp(HttpStatus.INTERNAL_SERVER_ERROR);
    }
    if (error instanceof DomainError) return this.fromDomain(error);
    if (error instanceof HttpException) {
      return this.fromHttp(error.getStatus(), error.message);
    }
    if (this.isClientError(error)) {
      return this.fromHttp(error.statusCode, error.message);
    }
    return this.fromHttp(HttpStatus.INTERNAL_SERVER_ERROR);
  }

  private fromDomain(error: DomainError): Problem {
    return {
      type: `/problems/${error.code}`,
      title: error.title,
      status: STATUS_BY_KIND[error.kind],
      detail: error.message,
      code: error.code,
      ...(error instanceof ValidationError && { errors: error.issues }),
    };
  }

  private fromHttp(status: number, message?: string): Problem {
    const title = STATUS_CODES[status] ?? 'Error';
    const detail = status < 500 ? message : 'An unexpected error occurred';
    return {
      type: 'about:blank',
      title,
      status,
      ...(detail && { detail }),
    };
  }

  private describe(error: unknown): string {
    return error instanceof Error
      ? (error.stack ?? error.message)
      : String(error);
  }

  private isClientError(
    error: unknown,
  ): error is { statusCode: number; message: string } {
    if (!(error instanceof Error) || !('statusCode' in error)) return false;
    const { statusCode } = error;
    return (
      typeof statusCode === 'number' && statusCode >= 400 && statusCode < 500
    );
  }
}
