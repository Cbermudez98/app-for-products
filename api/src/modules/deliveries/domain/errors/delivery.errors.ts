import { DomainError } from '@modules/shared/domain/errors/domain.error';

export class DeliveryNotFoundError extends DomainError {
  readonly kind = 'NOT_FOUND';
  readonly code = 'delivery-not-found';
  readonly title = 'Delivery not found';

  constructor(transactionUuid: string) {
    super(`Transaction ${transactionUuid} has no delivery`);
  }
}
