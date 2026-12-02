import { DomainError } from '@modules/shared/domain/errors/domain.error';

export class TransactionNotFoundError extends DomainError {
  readonly kind = 'NOT_FOUND';
  readonly code = 'transaction-not-found';
  readonly title = 'Transaction not found';

  constructor(uuid: string) {
    super(`Transaction ${uuid} does not exist`);
  }
}

export class TransactionConflictError extends DomainError {
  readonly kind = 'CONFLICT';
  readonly code = 'transaction-conflict';
  readonly title = 'Transaction conflict';

  constructor(uuid: string) {
    super(`Transaction ${uuid} belongs to another product`);
  }
}
