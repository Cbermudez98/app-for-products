import type { ResultAsync } from 'neverthrow';
import type { DomainError } from '@modules/shared/domain/errors/domain.error';
import { IProduct } from '../entity/product.entity';

export interface IProductPort {
  getProducts(): ResultAsync<IProduct[], DomainError>;
  getProductById(id: IProduct['uuid']): ResultAsync<IProduct, DomainError>;
}
