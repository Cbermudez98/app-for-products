import { Injectable } from '@nestjs/common';
import { errAsync, okAsync, ResultAsync } from 'neverthrow';
import { DataSource } from 'typeorm';
import { IDeliveryDetail } from '@modules/deliveries/domain/entity/delivery.entity';
import { DeliveryNotFoundError } from '@modules/deliveries/domain/errors/delivery.errors';
import { IDeliveryPort } from '@modules/deliveries/domain/port/delivery.port';
import { DomainError } from '@modules/shared/domain/errors/domain.error';
import { toDomainError } from '@modules/shared/domain/errors/unexpected.error';
import { DeliveryEntity } from '../entity/delivery.entity';

@Injectable()
export class DeliveryService implements IDeliveryPort {
  constructor(private readonly dataSource: DataSource) {}

  findByTransaction(
    transactionUuid: string,
  ): ResultAsync<IDeliveryDetail, DomainError> {
    return ResultAsync.fromPromise(
      this.dataSource.manager.findOne(DeliveryEntity, {
        where: { transactionUuid },
      }),
      toDomainError,
    ).andThen((delivery) => {
      if (!delivery) {
        return errAsync(new DeliveryNotFoundError(transactionUuid));
      }
      const { productUuid, status, address, department, city } = delivery;
      return okAsync({
        transactionUuid,
        productUuid,
        status,
        address,
        department,
        city,
      });
    });
  }
}
