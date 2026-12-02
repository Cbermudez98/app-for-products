import { DomainError } from './domain.error';

export class UnexpectedError extends DomainError {
  readonly kind = 'UNEXPECTED';
  readonly code = 'unexpected-error';
  readonly title = 'Unexpected error';

  constructor(cause: unknown) {
    super('An unexpected error occurred', { cause });
  }
}

export const toDomainError = (error: unknown): DomainError =>
  error instanceof DomainError ? error : new UnexpectedError(error);
