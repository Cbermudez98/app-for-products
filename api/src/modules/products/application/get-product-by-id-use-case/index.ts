import type { ResultAsync } from 'neverthrow';
import { IUseCasePort } from '@modules/core/application/ports/user-case.port';
import {
  IAvailableProduct,
  withAvailability,
} from '@modules/products/domain/entity/available-product.entity';
import { IProduct } from '@modules/products/domain/entity/product.entity';
import { IProductPort } from '@modules/products/domain/port/product.port';
import { IStockReservationPort } from '@modules/products/domain/port/stock-reservation.port';
import type { DomainError } from '@modules/shared/domain/errors/domain.error';

export class GetProductByIdUseCase implements IUseCasePort<
  IProduct['uuid'],
  IAvailableProduct
> {
  constructor(
    private readonly productPort: IProductPort,
    private readonly stockReservation: IStockReservationPort,
  ) {}

  execute(uuid: IProduct['uuid']): ResultAsync<IAvailableProduct, DomainError> {
    return this.productPort
      .getProductById(uuid)
      .andThen((product) =>
        this.stockReservation
          .countReserved([product.uuid])
          .map((reserved) => withAvailability(product, reserved)),
      );
  }
}
