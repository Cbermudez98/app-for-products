import type { ResultAsync } from 'neverthrow';
import { IUseCasePort } from '@modules/core/application/ports/user-case.port';
import { IProduct } from '@modules/products/domain/entity/product.entity';
import { IProductPort } from '@modules/products/domain/port/product.port';
import type { DomainError } from '@modules/shared/domain/errors/domain.error';

export class GetProductByIdUseCase implements IUseCasePort<
  IProduct['uuid'],
  IProduct
> {
  constructor(private readonly productPort: IProductPort) {}

  execute(uuid: IProduct['uuid']): ResultAsync<IProduct, DomainError> {
    return this.productPort.getProductById(uuid);
  }
}
