import { Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { CustomerEntity } from '@modules/customers/infrastructure/entity/customer.entity';
import { DeliveryEventEntity } from '@modules/deliveries/infrastructure/entity/delivery-event.entity';
import { DeliveryEntity } from '@modules/deliveries/infrastructure/entity/delivery.entity';
import {
  ProductNotFoundError,
  ProductOutOfStockError,
} from '@modules/products/domain/errors/product.errors';
import { ProductEntity } from '@modules/products/infrastructure/entity/product.entity';
import { UnexpectedError } from '@modules/shared/domain/errors/unexpected.error';
import { INewTransaction } from '@modules/transactions/domain/entity/transaction.entity';
import {
  TransactionConflictError,
  TransactionNotFoundError,
} from '@modules/transactions/domain/errors/transaction.errors';
import { TransactionEntity } from '../entity/transaction.entity';
import { TransactionService } from './transaction.service';

describe('TransactionService', () => {
  const createdAt = new Date('2026-12-01T10:00:00Z');

  const product = { uuid: 'product-1', price: 2899, stock: 5 };

  const pendingEntity = {
    uuid: 'tx-1',
    productUuid: 'product-1',
    status: 'PENDING',
    gatewayId: null,
    productAmountInCents: 289900,
    baseFeeInCents: 300000,
    deliveryFeeInCents: 1000000,
    totalInCents: 1589900,
    createdAt,
    delivery: { status: 'PENDING' },
  };

  const newTransaction: INewTransaction = {
    uuid: 'tx-1',
    productUuid: 'product-1',
    baseFeeInCents: 300000,
    deliveryFeeInCents: 1000000,
    customer: {
      firstName: 'Ana',
      lastName: 'Prueba',
      email: 'test@example.com',
      phone: '3000000000',
    },
    delivery: { address: 'Calle 1', department: 'Antioquia', city: 'Medellín' },
  };

  let findProduct: jest.Mock;
  let findTransaction: jest.Mock;
  let execute: jest.Mock;
  let manager: Record<string, jest.Mock>;
  let dataSource: { manager: typeof manager; transaction: jest.Mock };
  let service: TransactionService;

  beforeEach(() => {
    findProduct = jest.fn().mockResolvedValue(product);
    findTransaction = jest.fn().mockResolvedValue(pendingEntity);
    execute = jest.fn().mockResolvedValue({ affected: 1 });
    const queryBuilder = {
      update: jest.fn().mockReturnThis(),
      set: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      execute,
    };
    manager = {
      findOne: jest.fn((entity: unknown) =>
        entity === ProductEntity ? findProduct() : findTransaction(),
      ),
      countBy: jest.fn().mockResolvedValue(0),
      create: jest.fn((_entity: unknown, data: object) => data),
      save: jest.fn().mockResolvedValue({ uuid: 'customer-1' }),
      insert: jest
        .fn()
        .mockResolvedValue({ identifiers: [{ uuid: 'delivery-1' }] }),
      findOneByOrFail: jest.fn().mockResolvedValue({ uuid: 'delivery-1' }),
      update: jest.fn().mockResolvedValue({ affected: 1 }),
      find: jest.fn().mockResolvedValue([pendingEntity]),
      createQueryBuilder: jest.fn().mockReturnValue(queryBuilder),
    };
    dataSource = {
      manager,
      transaction: jest.fn((work: (entityManager: typeof manager) => unknown) =>
        work(manager),
      ),
    };
    service = new TransactionService(dataSource as unknown as DataSource);
    jest.spyOn(Logger.prototype, 'error').mockImplementation();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('creates a pending transaction with its customer and delivery', async () => {
    findTransaction
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(pendingEntity);

    const result = await service.create(newTransaction);

    expect(manager.findOne).toHaveBeenCalledWith(ProductEntity, {
      where: { uuid: 'product-1' },
      lock: { mode: 'pessimistic_write' },
    });
    expect(manager.create).toHaveBeenCalledWith(
      CustomerEntity,
      newTransaction.customer,
    );
    expect(manager.insert).toHaveBeenCalledWith(TransactionEntity, {
      uuid: 'tx-1',
      productUuid: 'product-1',
      customerUuid: 'customer-1',
      productAmountInCents: 289900,
      baseFeeInCents: 300000,
      deliveryFeeInCents: 1000000,
      totalInCents: 1589900,
    });
    expect(manager.insert).toHaveBeenCalledWith(DeliveryEntity, {
      ...newTransaction.delivery,
      transactionUuid: 'tx-1',
    });
    expect(manager.insert).toHaveBeenCalledWith(DeliveryEventEntity, {
      deliveryUuid: 'delivery-1',
      status: 'PENDING',
    });
    expect(result._unsafeUnwrap()).toEqual({
      transaction: expect.objectContaining({
        uuid: 'tx-1',
        deliveryStatus: 'PENDING',
      }),
      isNew: true,
    });
  });

  it('returns the existing transaction when the same payment is retried', async () => {
    const result = await service.create(newTransaction);

    expect(manager.insert).not.toHaveBeenCalled();
    expect(result._unsafeUnwrap().isNew).toBe(false);
  });

  it('rejects a retried payment for another product', async () => {
    findTransaction.mockResolvedValue({
      ...pendingEntity,
      productUuid: 'product-2',
    });

    const result = await service.create(newTransaction);

    expect(result._unsafeUnwrapErr()).toBeInstanceOf(TransactionConflictError);
  });

  it('rejects a product that does not exist', async () => {
    findProduct.mockResolvedValue(null);

    const result = await service.create(newTransaction);

    expect(result._unsafeUnwrapErr()).toBeInstanceOf(ProductNotFoundError);
  });

  it('rejects the purchase when every unit is reserved', async () => {
    findTransaction.mockResolvedValue(null);
    manager.countBy.mockResolvedValue(5);

    const result = await service.create(newTransaction);

    expect(manager.countBy).toHaveBeenCalledWith(TransactionEntity, {
      productUuid: 'product-1',
      status: 'PENDING',
    });
    expect(result._unsafeUnwrapErr()).toBeInstanceOf(ProductOutOfStockError);
  });

  it('reports a database failure as an unexpected error', async () => {
    dataSource.transaction.mockRejectedValue(new Error('db down'));

    const result = await service.create(newTransaction);

    expect(result._unsafeUnwrapErr()).toBeInstanceOf(UnexpectedError);
  });

  it('finds a transaction by its uuid', async () => {
    const result = await service.findById('tx-1');

    expect(result._unsafeUnwrap()).toEqual({
      uuid: 'tx-1',
      productUuid: 'product-1',
      status: 'PENDING',
      deliveryStatus: 'PENDING',
      gatewayId: null,
      productAmountInCents: 289900,
      baseFeeInCents: 300000,
      deliveryFeeInCents: 1000000,
      totalInCents: 1589900,
      createdAt,
    });
  });

  it('reports a transaction that does not exist', async () => {
    findTransaction.mockResolvedValue(null);

    const result = await service.findById('tx-1');

    expect(result._unsafeUnwrapErr()).toBeInstanceOf(TransactionNotFoundError);
  });

  it('lists the oldest pending transactions', async () => {
    const result = await service.findPending();

    expect(manager.find).toHaveBeenCalledWith(TransactionEntity, {
      where: { status: 'PENDING' },
      relations: { delivery: true },
      order: { createdAt: 'ASC' },
      take: 20,
    });
    expect(result._unsafeUnwrap()).toHaveLength(1);
  });

  it('saves the id that the gateway gave to the payment', async () => {
    const result = await service.setGatewayId('tx-1', 'gateway-1');

    expect(manager.update).toHaveBeenCalledWith(
      TransactionEntity,
      { uuid: 'tx-1' },
      { gatewayId: 'gateway-1' },
    );
    expect(result.isOk()).toBe(true);
  });

  it('assigns the product and takes one unit when the payment is approved', async () => {
    const result = await service.finalize('tx-1', 'APPROVED');

    expect(manager.update).toHaveBeenCalledWith(
      TransactionEntity,
      { uuid: 'tx-1', status: 'PENDING' },
      { status: 'APPROVED' },
    );
    expect(execute).toHaveBeenCalled();
    expect(manager.update).toHaveBeenCalledWith(
      DeliveryEntity,
      { transactionUuid: 'tx-1' },
      { status: 'ASSIGNED', productUuid: 'product-1' },
    );
    expect(manager.insert).toHaveBeenCalledWith(DeliveryEventEntity, {
      deliveryUuid: 'delivery-1',
      status: 'ASSIGNED',
    });
    expect(result._unsafeUnwrap().deliveryStatus).toBe('ASSIGNED');
  });

  it('marks the delivery out of stock when no unit is left', async () => {
    execute.mockResolvedValue({ affected: 0 });

    const result = await service.finalize('tx-1', 'APPROVED');

    expect(Logger.prototype.error).toHaveBeenCalledWith(
      'tx-1: paid but out of stock',
    );
    expect(result._unsafeUnwrap().deliveryStatus).toBe('OUT_OF_STOCK');
  });

  it('cancels the delivery when the payment is declined', async () => {
    const result = await service.finalize('tx-1', 'DECLINED');

    expect(execute).not.toHaveBeenCalled();
    expect(manager.update).toHaveBeenCalledWith(
      DeliveryEntity,
      { transactionUuid: 'tx-1' },
      { status: 'CANCELLED', productUuid: null },
    );
    expect(result._unsafeUnwrap().deliveryStatus).toBe('CANCELLED');
  });

  it('does not apply the result twice', async () => {
    manager.update.mockResolvedValue({ affected: 0 });

    const result = await service.finalize('tx-1', 'APPROVED');

    expect(execute).not.toHaveBeenCalled();
    expect(manager.update).toHaveBeenCalledTimes(1);
    expect(manager.insert).not.toHaveBeenCalled();
    expect(result._unsafeUnwrap().deliveryStatus).toBe('PENDING');
  });
});
