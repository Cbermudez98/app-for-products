import { DomainError } from '@modules/shared/domain/errors/domain.error';

export class ProductNotFoundError extends DomainError {
  readonly kind = 'NOT_FOUND';
  readonly code = 'product-not-found';
  readonly title = 'Product not found';

  constructor(uuid: string) {
    super(`Product ${uuid} does not exist`);
  }
}

export class ProductOutOfStockError extends DomainError {
  readonly kind = 'CONFLICT';
  readonly code = 'product-out-of-stock';
  readonly title = 'Product out of stock';

  constructor(uuid: string) {
    super(`Product ${uuid} has no units available`);
  }
}
