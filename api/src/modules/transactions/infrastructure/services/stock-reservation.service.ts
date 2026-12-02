import { Injectable } from '@nestjs/common';
import { okAsync, ResultAsync } from 'neverthrow';
import { DataSource, In } from 'typeorm';
import {
  IStockReservationPort,
  ReservedUnits,
} from '@modules/products/domain/port/stock-reservation.port';
import { DomainError } from '@modules/shared/domain/errors/domain.error';
import { toDomainError } from '@modules/shared/domain/errors/unexpected.error';
import { TransactionEntity } from '../entity/transaction.entity';

interface IReservedRow {
  productUuid: string;
  reserved: string;
}

@Injectable()
export class StockReservationService implements IStockReservationPort {
  constructor(private readonly dataSource: DataSource) {}

  countReserved(
    productUuids: string[],
  ): ResultAsync<ReservedUnits, DomainError> {
    if (!productUuids.length) return okAsync({});

    return ResultAsync.fromPromise(
      this.dataSource.manager
        .createQueryBuilder(TransactionEntity, 'transaction')
        .select('transaction.productUuid', 'productUuid')
        .addSelect('COUNT(*)', 'reserved')
        .where({ productUuid: In(productUuids), status: 'PENDING' })
        .groupBy('transaction.productUuid')
        .getRawMany<IReservedRow>(),
      toDomainError,
    ).map((rows) =>
      Object.fromEntries(
        rows.map(({ productUuid, reserved }) => [
          productUuid,
          Number(reserved),
        ]),
      ),
    );
  }
}
