import { ProductNotFoundError } from '@modules/products/domain/errors/product.errors';
import { toDomainError, UnexpectedError } from './unexpected.error';

describe('toDomainError', () => {
  it('keeps a domain error as it is', () => {
    const notFound = new ProductNotFoundError('product-1');

    expect(toDomainError(notFound)).toBe(notFound);
  });

  it('wraps any other error and keeps it as the cause', () => {
    const failure = new Error('db down');

    const error = toDomainError(failure);

    expect(error).toBeInstanceOf(UnexpectedError);
    expect(error.cause).toBe(failure);
    expect(error.kind).toBe('UNEXPECTED');
  });
});
