import { Injectable } from '@nestjs/common';
import { errAsync, okAsync, ResultAsync } from 'neverthrow';
import { DataSource, In, LessThan } from 'typeorm';
import { ProductEntity } from '@modules/products/infrastructure/entity/product.entity';
import {
  ICarrier,
  IDeliveryDetail,
  IShipmentStep,
  ShipmentStatus,
} from '@modules/deliveries/domain/entity/delivery.entity';
import { DeliveryNotFoundError } from '@modules/deliveries/domain/errors/delivery.errors';
import { IDeliveryPort } from '@modules/deliveries/domain/port/delivery.port';
import { DomainError } from '@modules/shared/domain/errors/domain.error';
import { toDomainError } from '@modules/shared/domain/errors/unexpected.error';
import { DeliveryEventEntity } from '../entity/delivery-event.entity';
import { DeliveryEntity } from '../entity/delivery.entity';

const STALLED_BATCH = 20;
const IN_PROGRESS: ShipmentStatus[] = ['ASSIGNED', 'PICKED_UP', 'IN_TRANSIT'];

@Injectable()
export class DeliveryService implements IDeliveryPort {
  constructor(private readonly dataSource: DataSource) {}

  findByTransaction(
    transactionUuid: string,
  ): ResultAsync<IDeliveryDetail, DomainError> {
    return this.run(() =>
      this.dataSource.manager.findOne(DeliveryEntity, {
        where: { transactionUuid },
        relations: { events: true },
        order: { events: { occurredAt: 'ASC' } },
      }),
    ).andThen((delivery) =>
      delivery
        ? okAsync(this.toDetail(delivery))
        : errAsync(new DeliveryNotFoundError(transactionUuid)),
    );
  }

  advance(
    step: IShipmentStep,
    carrier: ICarrier | null,
  ): ResultAsync<boolean, DomainError> {
    return this.run(() =>
      this.dataSource.transaction(async (manager) => {
        const updated = await manager.update(
          DeliveryEntity,
          { transactionUuid: step.transactionUuid, status: step.from },
          { status: step.to, ...(carrier && this.toColumns(carrier)) },
        );
        if (!updated.affected) return false;

        const delivery = await manager.findOneByOrFail(DeliveryEntity, {
          transactionUuid: step.transactionUuid,
        });
        await manager.insert(DeliveryEventEntity, {
          deliveryUuid: delivery.uuid,
          status: step.to,
        });
        return true;
      }),
    );
  }

  failStalled(updatedBefore: Date): ResultAsync<number, DomainError> {
    return this.run(async () => {
      const deliveries = await this.dataSource.manager.find(DeliveryEntity, {
        where: { status: In(IN_PROGRESS), updatedAt: LessThan(updatedBefore) },
        order: { updatedAt: 'ASC' },
        take: STALLED_BATCH,
      });
      let failed = 0;
      for (const delivery of deliveries) {
        if (await this.fail(delivery)) failed += 1;
      }
      return failed;
    });
  }

  private fail(delivery: DeliveryEntity): Promise<boolean> {
    return this.dataSource.transaction(async (manager) => {
      const updated = await manager.update(
        DeliveryEntity,
        { uuid: delivery.uuid, status: delivery.status },
        { status: 'FAILED', productUuid: null },
      );
      if (!updated.affected) return false;

      if (delivery.productUuid) {
        await manager.increment(
          ProductEntity,
          { uuid: delivery.productUuid },
          'stock',
          1,
        );
      }
      await manager.insert(DeliveryEventEntity, {
        deliveryUuid: delivery.uuid,
        status: 'FAILED',
      });
      return true;
    });
  }

  private run<T>(operation: () => Promise<T>): ResultAsync<T, DomainError> {
    return ResultAsync.fromPromise(operation(), toDomainError);
  }

  private toColumns(carrier: ICarrier): Partial<DeliveryEntity> {
    return {
      carrierCompany: carrier.company,
      trackingNumber: carrier.trackingNumber,
      driverName: carrier.driverName,
      vehiclePlate: carrier.vehiclePlate,
      estimatedDeliveryAt: carrier.estimatedDeliveryAt,
    };
  }

  private toDetail(delivery: DeliveryEntity): IDeliveryDetail {
    return {
      transactionUuid: delivery.transactionUuid,
      productUuid: delivery.productUuid,
      status: delivery.status,
      address: delivery.address,
      department: delivery.department,
      city: delivery.city,
      carrier: this.toCarrier(delivery),
      events: delivery.events.map(({ status, occurredAt }) => ({
        status,
        occurredAt,
      })),
    };
  }

  private toCarrier(delivery: DeliveryEntity): ICarrier | null {
    const {
      carrierCompany,
      trackingNumber,
      driverName,
      vehiclePlate,
      estimatedDeliveryAt,
    } = delivery;
    if (
      !carrierCompany ||
      !trackingNumber ||
      !driverName ||
      !vehiclePlate ||
      !estimatedDeliveryAt
    ) {
      return null;
    }
    return {
      company: carrierCompany,
      trackingNumber,
      driverName,
      vehiclePlate,
      estimatedDeliveryAt,
    };
  }
}
