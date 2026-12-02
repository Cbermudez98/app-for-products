import type { ResultAsync } from 'neverthrow';
import type { DomainError } from '@modules/shared/domain/errors/domain.error';
import { IProduct } from '../entity/product.entity';

export type ReservedUnits = Record<IProduct['uuid'], number>;

export interface IStockReservationPort {
  countReserved(
    productUuids: IProduct['uuid'][],
  ): ResultAsync<ReservedUnits, DomainError>;
}
