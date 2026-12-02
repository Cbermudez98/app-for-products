import { DomainError } from '@modules/shared/domain/errors/domain.error';

export class CustomerNotFoundError extends DomainError {
  readonly kind = 'NOT_FOUND';
  readonly code = 'customer-not-found';
  readonly title = 'Customer not found';

  constructor(transactionUuid: string) {
    super(`Transaction ${transactionUuid} has no customer`);
  }
}
