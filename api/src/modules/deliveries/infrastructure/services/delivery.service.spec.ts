import { DataSource, In, LessThan } from 'typeorm';
import { ICarrier } from '@modules/deliveries/domain/entity/delivery.entity';
import { DeliveryNotFoundError } from '@modules/deliveries/domain/errors/delivery.errors';
import { ProductEntity } from '@modules/products/infrastructure/entity/product.entity';
import { UnexpectedError } from '@modules/shared/domain/errors/unexpected.error';
import { DeliveryEventEntity } from '../entity/delivery-event.entity';
import { DeliveryEntity } from '../entity/delivery.entity';
import { DeliveryService } from './delivery.service';

describe('DeliveryService', () => {
  const estimatedDeliveryAt = new Date('2026-12-05T15:00:00Z');
  const occurredAt = new Date('2026-12-02T10:00:00Z');

  const carrier: ICarrier = {
    company: 'Envíos Rápidos',
    trackingNumber: 'GU0123456789',
    driverName: 'Laura Gómez',
    vehiclePlate: 'KTM482',
    estimatedDeliveryAt,
  };

  const deliveryEntity = {
    uuid: 'delivery-1',
    transactionUuid: 'tx-1',
    productUuid: 'product-1',
    status: 'ASSIGNED',
    address: 'Calle 1',
    department: 'Antioquia',
    city: 'Medellín',
    carrierCompany: null,
    trackingNumber: null,
    driverName: null,
    vehiclePlate: null,
    estimatedDeliveryAt: null,
    events: [{ uuid: 'event-1', status: 'ASSIGNED', occurredAt }],
  };

  let manager: Record<string, jest.Mock>;
  let service: DeliveryService;

  beforeEach(() => {
    manager = {
      findOne: jest.fn().mockResolvedValue(deliveryEntity),
      find: jest.fn().mockResolvedValue([deliveryEntity]),
      update: jest.fn().mockResolvedValue({ affected: 1 }),
      findOneByOrFail: jest.fn().mockResolvedValue(deliveryEntity),
      insert: jest.fn().mockResolvedValue(undefined),
      increment: jest.fn().mockResolvedValue(undefined),
    };
    const dataSource = {
      manager,
      transaction: jest.fn((work: (entityManager: typeof manager) => unknown) =>
        work(manager),
      ),
    };
    service = new DeliveryService(dataSource as unknown as DataSource);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('returns the delivery with its history, oldest first', async () => {
    const result = await service.findByTransaction('tx-1');

    expect(manager.findOne).toHaveBeenCalledWith(DeliveryEntity, {
      where: { transactionUuid: 'tx-1' },
      relations: { events: true },
      order: { events: { occurredAt: 'ASC' } },
    });
    expect(result._unsafeUnwrap()).toEqual({
      transactionUuid: 'tx-1',
      productUuid: 'product-1',
      status: 'ASSIGNED',
      address: 'Calle 1',
      department: 'Antioquia',
      city: 'Medellín',
      carrier: null,
      events: [{ status: 'ASSIGNED', occurredAt }],
    });
  });

  it('includes the carrier once the package is picked up', async () => {
    manager.findOne.mockResolvedValue({
      ...deliveryEntity,
      status: 'PICKED_UP',
      carrierCompany: carrier.company,
      trackingNumber: carrier.trackingNumber,
      driverName: carrier.driverName,
      vehiclePlate: carrier.vehiclePlate,
      estimatedDeliveryAt,
    });

    const result = await service.findByTransaction('tx-1');

    expect(result._unsafeUnwrap().carrier).toEqual(carrier);
  });

  it('reports a transaction without delivery', async () => {
    manager.findOne.mockResolvedValue(null);

    const result = await service.findByTransaction('tx-1');

    expect(result._unsafeUnwrapErr()).toBeInstanceOf(DeliveryNotFoundError);
  });

  it('reports a database failure as an unexpected error', async () => {
    manager.findOne.mockRejectedValue(new Error('db down'));

    const result = await service.findByTransaction('tx-1');

    expect(result._unsafeUnwrapErr()).toBeInstanceOf(UnexpectedError);
  });

  it('advances the delivery only from the expected status and records it', async () => {
    const result = await service.advance(
      { transactionUuid: 'tx-1', from: 'IN_TRANSIT', to: 'DELIVERED' },
      null,
    );

    expect(manager.update).toHaveBeenCalledWith(
      DeliveryEntity,
      { transactionUuid: 'tx-1', status: 'IN_TRANSIT' },
      { status: 'DELIVERED' },
    );
    expect(manager.insert).toHaveBeenCalledWith(DeliveryEventEntity, {
      deliveryUuid: 'delivery-1',
      status: 'DELIVERED',
    });
    expect(result._unsafeUnwrap()).toBe(true);
  });

  it('saves the carrier when the package is picked up', async () => {
    await service.advance(
      { transactionUuid: 'tx-1', from: 'ASSIGNED', to: 'PICKED_UP' },
      carrier,
    );

    expect(manager.update).toHaveBeenCalledWith(
      DeliveryEntity,
      { transactionUuid: 'tx-1', status: 'ASSIGNED' },
      {
        status: 'PICKED_UP',
        carrierCompany: carrier.company,
        trackingNumber: carrier.trackingNumber,
        driverName: carrier.driverName,
        vehiclePlate: carrier.vehiclePlate,
        estimatedDeliveryAt,
      },
    );
  });

  it('ignores a step that was already applied', async () => {
    manager.update.mockResolvedValue({ affected: 0 });

    const result = await service.advance(
      { transactionUuid: 'tx-1', from: 'ASSIGNED', to: 'PICKED_UP' },
      carrier,
    );

    expect(manager.insert).not.toHaveBeenCalled();
    expect(result._unsafeUnwrap()).toBe(false);
  });

  it('fails the shipments that stopped moving and gives their unit back', async () => {
    const updatedBefore = new Date('2026-12-02T09:55:00Z');
    manager.find.mockResolvedValue([
      deliveryEntity,
      { ...deliveryEntity, uuid: 'delivery-2', status: 'IN_TRANSIT' },
    ]);

    const result = await service.failStalled(updatedBefore);

    expect(manager.find).toHaveBeenCalledWith(DeliveryEntity, {
      where: {
        status: In(['ASSIGNED', 'PICKED_UP', 'IN_TRANSIT']),
        updatedAt: LessThan(updatedBefore),
      },
      order: { updatedAt: 'ASC' },
      take: 20,
    });
    expect(manager.update).toHaveBeenCalledWith(
      DeliveryEntity,
      { uuid: 'delivery-2', status: 'IN_TRANSIT' },
      { status: 'FAILED', productUuid: null },
    );
    expect(manager.increment).toHaveBeenCalledTimes(2);
    expect(manager.increment).toHaveBeenCalledWith(
      ProductEntity,
      { uuid: 'product-1' },
      'stock',
      1,
    );
    expect(manager.insert).toHaveBeenCalledWith(DeliveryEventEntity, {
      deliveryUuid: 'delivery-2',
      status: 'FAILED',
    });
    expect(result._unsafeUnwrap()).toBe(2);
  });

  it('skips a shipment that moved while it was being failed', async () => {
    manager.update.mockResolvedValue({ affected: 0 });

    const result = await service.failStalled(new Date());

    expect(manager.increment).not.toHaveBeenCalled();
    expect(manager.insert).not.toHaveBeenCalled();
    expect(result._unsafeUnwrap()).toBe(0);
  });

  it('does not touch the stock of a delivery without a product', async () => {
    manager.find.mockResolvedValue([{ ...deliveryEntity, productUuid: null }]);

    const result = await service.failStalled(new Date());

    expect(manager.increment).not.toHaveBeenCalled();
    expect(result._unsafeUnwrap()).toBe(1);
  });
});
