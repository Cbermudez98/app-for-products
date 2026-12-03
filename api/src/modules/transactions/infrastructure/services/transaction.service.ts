import { Injectable, Logger } from '@nestjs/common';
import { ResultAsync } from 'neverthrow';
import { DataSource, EntityManager } from 'typeorm';
import {
  ProductNotFoundError,
  ProductOutOfStockError,
} from '@modules/products/domain/errors/product.errors';
import { CustomerEntity } from '@modules/customers/infrastructure/entity/customer.entity';
import { type DeliveryStatus } from '@modules/deliveries/domain/entity/delivery.entity';
import { DeliveryEventEntity } from '@modules/deliveries/infrastructure/entity/delivery-event.entity';
import { DeliveryEntity } from '@modules/deliveries/infrastructure/entity/delivery.entity';
import { ProductEntity } from '@modules/products/infrastructure/entity/product.entity';
import {
  FinalStatus,
  ICreatedTransaction,
  INewTransaction,
  ITransaction,
} from '@modules/transactions/domain/entity/transaction.entity';
import {
  TransactionConflictError,
  TransactionNotFoundError,
} from '@modules/transactions/domain/errors/transaction.errors';
import { DomainError } from '@modules/shared/domain/errors/domain.error';
import { toDomainError } from '@modules/shared/domain/errors/unexpected.error';
import { ITransactionPort } from '@modules/transactions/domain/port/transaction.port';
import { TransactionEntity } from '../entity/transaction.entity';

const PENDING_BATCH = 20;

@Injectable()
export class TransactionService implements ITransactionPort {
  private readonly logger = new Logger(TransactionService.name);

  constructor(private readonly dataSource: DataSource) {}

  create(data: INewTransaction): ResultAsync<ICreatedTransaction, DomainError> {
    return this.run(async () =>
      this.dataSource.transaction(async (manager) => {
        const product = await manager.findOne(ProductEntity, {
          where: { uuid: data.productUuid },
          lock: { mode: 'pessimistic_write' },
        });
        if (!product) throw new ProductNotFoundError(data.productUuid);

        const existing = await this.find(manager, data.uuid);
        if (existing) {
          if (existing.productUuid !== data.productUuid) {
            throw new TransactionConflictError(data.uuid);
          }
          return { transaction: existing, isNew: false };
        }

        const pending = await manager.countBy(TransactionEntity, {
          productUuid: data.productUuid,
          status: 'PENDING',
        });
        if (product.stock - pending < 1) {
          throw new ProductOutOfStockError(data.productUuid);
        }

        const customer = await manager.save(
          manager.create(CustomerEntity, data.customer),
        );
        const productAmountInCents = Math.round(product.price * 100);
        await manager.insert(TransactionEntity, {
          uuid: data.uuid,
          productUuid: data.productUuid,
          customerUuid: customer.uuid,
          productAmountInCents,
          baseFeeInCents: data.baseFeeInCents,
          deliveryFeeInCents: data.deliveryFeeInCents,
          totalInCents:
            productAmountInCents +
            data.baseFeeInCents +
            data.deliveryFeeInCents,
        });
        const delivery = await manager.insert(DeliveryEntity, {
          ...data.delivery,
          transactionUuid: data.uuid,
        });
        await manager.insert(DeliveryEventEntity, {
          deliveryUuid: (
            delivery.identifiers[0] as Pick<DeliveryEntity, 'uuid'>
          ).uuid,
          status: 'PENDING',
        });

        return {
          transaction: await this.findOrFail(manager, data.uuid),
          isNew: true,
        };
      }),
    );
  }

  findById(uuid: ITransaction['uuid']): ResultAsync<ITransaction, DomainError> {
    return this.run(() => this.findOrFail(this.dataSource.manager, uuid));
  }

  findPending(): ResultAsync<ITransaction[], DomainError> {
    return this.run(async () => {
      const transactions = await this.dataSource.manager.find(
        TransactionEntity,
        {
          where: { status: 'PENDING' },
          relations: { delivery: true },
          order: { createdAt: 'ASC' },
          take: PENDING_BATCH,
        },
      );
      return transactions.map((transaction) => this.toDomain(transaction));
    });
  }

  setGatewayId(
    uuid: ITransaction['uuid'],
    gatewayId: string,
  ): ResultAsync<void, DomainError> {
    return this.run(async () => {
      await this.dataSource.manager.update(
        TransactionEntity,
        { uuid },
        { gatewayId },
      );
    });
  }

  finalize(
    uuid: ITransaction['uuid'],
    status: FinalStatus,
  ): ResultAsync<ITransaction, DomainError> {
    return this.run(() =>
      this.dataSource.transaction(async (manager) => {
        const updated = await manager.update(
          TransactionEntity,
          { uuid, status: 'PENDING' },
          { status },
        );
        const transaction = await this.findOrFail(manager, uuid);
        if (!updated.affected) return transaction;

        const deliveryStatus: DeliveryStatus =
          status === 'APPROVED'
            ? await this.takeUnit(manager, transaction)
            : 'CANCELLED';
        await manager.update(
          DeliveryEntity,
          { transactionUuid: uuid },
          {
            status: deliveryStatus,
            productUuid:
              deliveryStatus === 'ASSIGNED' ? transaction.productUuid : null,
          },
        );
        const delivery = await manager.findOneByOrFail(DeliveryEntity, {
          transactionUuid: uuid,
        });
        await manager.insert(DeliveryEventEntity, {
          deliveryUuid: delivery.uuid,
          status: deliveryStatus,
        });
        return { ...transaction, deliveryStatus };
      }),
    );
  }

  private run<T>(operation: () => Promise<T>): ResultAsync<T, DomainError> {
    return ResultAsync.fromPromise(operation(), toDomainError);
  }

  private async takeUnit(
    manager: EntityManager,
    transaction: ITransaction,
  ): Promise<DeliveryStatus> {
    const taken = await manager
      .createQueryBuilder()
      .update(ProductEntity)
      .set({ stock: () => '"stock" - 1' })
      .where('uuid = :uuid AND stock > 0', { uuid: transaction.productUuid })
      .execute();
    if (taken.affected) return 'ASSIGNED';

    this.logger.error(`${transaction.uuid}: paid but out of stock`);
    return 'OUT_OF_STOCK';
  }

  private async findOrFail(
    manager: EntityManager,
    uuid: string,
  ): Promise<ITransaction> {
    const transaction = await this.find(manager, uuid);
    if (!transaction) throw new TransactionNotFoundError(uuid);
    return transaction;
  }

  private async find(
    manager: EntityManager,
    uuid: string,
  ): Promise<ITransaction | null> {
    const transaction = await manager.findOne(TransactionEntity, {
      where: { uuid },
      relations: { delivery: true },
    });
    return transaction && this.toDomain(transaction);
  }

  private toDomain(transaction: TransactionEntity): ITransaction {
    return {
      uuid: transaction.uuid,
      productUuid: transaction.productUuid,
      status: transaction.status,
      deliveryStatus: transaction.delivery.status,
      gatewayId: transaction.gatewayId,
      productAmountInCents: transaction.productAmountInCents,
      baseFeeInCents: transaction.baseFeeInCents,
      deliveryFeeInCents: transaction.deliveryFeeInCents,
      totalInCents: transaction.totalInCents,
      createdAt: transaction.createdAt,
    };
  }
}
