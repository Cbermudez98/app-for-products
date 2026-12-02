import type { ResultAsync } from 'neverthrow';
import { IUseCasePort } from '@modules/core/application/ports/user-case.port';
import {
  IAvailableProduct,
  withAvailability,
} from '@modules/products/domain/entity/available-product.entity';
import { IProductPort } from '@modules/products/domain/port/product.port';
import { IStockReservationPort } from '@modules/products/domain/port/stock-reservation.port';
import type { DomainError } from '@modules/shared/domain/errors/domain.error';

export class GetProductUseCase implements IUseCasePort<
  undefined,
  IAvailableProduct[]
> {
  constructor(
    private readonly productPort: IProductPort,
    private readonly stockReservation: IStockReservationPort,
  ) {}

  execute(): ResultAsync<IAvailableProduct[], DomainError> {
    return this.productPort
      .getProducts()
      .andThen((products) =>
        this.stockReservation
          .countReserved(products.map(({ uuid }) => uuid))
          .map((reserved) =>
            products.map((product) => withAvailability(product, reserved)),
          ),
      );
  }
}
