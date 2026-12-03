import { errAsync, okAsync } from 'neverthrow';
import { ICarrier } from '@modules/deliveries/domain/entity/delivery.entity';
import { ICarrierPort } from '@modules/deliveries/domain/port/carrier.port';
import { IDeliveryPort } from '@modules/deliveries/domain/port/delivery.port';
import { IShipmentQueuePort } from '@modules/deliveries/domain/port/shipment-queue.port';
import { UnexpectedError } from '@modules/shared/domain/errors/unexpected.error';
import { AdvanceShipmentUseCase } from '.';

describe('AdvanceShipmentUseCase', () => {
  const carrier: ICarrier = {
    company: 'Envíos Rápidos',
    trackingNumber: 'GU0123456789',
    driverName: 'Laura Gómez',
    vehiclePlate: 'KTM482',
    estimatedDeliveryAt: new Date('2026-12-05T15:00:00Z'),
  };

  let deliveryPort: jest.Mocked<IDeliveryPort>;
  let carrierPort: jest.Mocked<ICarrierPort>;
  let shipmentQueue: jest.Mocked<IShipmentQueuePort>;
  let useCase: AdvanceShipmentUseCase;

  beforeEach(() => {
    deliveryPort = {
      findByTransaction: jest.fn(),
      advance: jest.fn(),
      failStalled: jest.fn(),
    };
    carrierPort = { assign: jest.fn() };
    shipmentQueue = { enqueue: jest.fn() };
    deliveryPort.advance.mockReturnValue(okAsync(true));
    carrierPort.assign.mockReturnValue(carrier);
    shipmentQueue.enqueue.mockReturnValue(okAsync(undefined));
    useCase = new AdvanceShipmentUseCase(
      deliveryPort,
      carrierPort,
      shipmentQueue,
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('assigns a carrier when the package is picked up and schedules the next step', async () => {
    const result = await useCase.execute({
      transactionUuid: 'tx-1',
      from: 'ASSIGNED',
      to: 'PICKED_UP',
    });

    expect(deliveryPort.advance).toHaveBeenCalledWith(
      { transactionUuid: 'tx-1', from: 'ASSIGNED', to: 'PICKED_UP' },
      carrier,
    );
    expect(shipmentQueue.enqueue).toHaveBeenCalledWith({
      transactionUuid: 'tx-1',
      from: 'PICKED_UP',
      to: 'IN_TRANSIT',
    });
    expect(result.isOk()).toBe(true);
  });

  it('keeps the carrier on the next steps', async () => {
    await useCase.execute({
      transactionUuid: 'tx-1',
      from: 'PICKED_UP',
      to: 'IN_TRANSIT',
    });

    expect(carrierPort.assign).not.toHaveBeenCalled();
    expect(deliveryPort.advance).toHaveBeenCalledWith(
      { transactionUuid: 'tx-1', from: 'PICKED_UP', to: 'IN_TRANSIT' },
      null,
    );
  });

  it('stops after the package is delivered', async () => {
    await useCase.execute({
      transactionUuid: 'tx-1',
      from: 'IN_TRANSIT',
      to: 'DELIVERED',
    });

    expect(shipmentQueue.enqueue).not.toHaveBeenCalled();
  });

  it('does not schedule anything for a repeated message', async () => {
    deliveryPort.advance.mockReturnValue(okAsync(false));

    await useCase.execute({
      transactionUuid: 'tx-1',
      from: 'ASSIGNED',
      to: 'PICKED_UP',
    });

    expect(shipmentQueue.enqueue).not.toHaveBeenCalled();
  });

  it('reports when the delivery cannot be updated', async () => {
    const failure = new UnexpectedError(new Error('db down'));
    deliveryPort.advance.mockReturnValue(errAsync(failure));

    const result = await useCase.execute({
      transactionUuid: 'tx-1',
      from: 'ASSIGNED',
      to: 'PICKED_UP',
    });

    expect(result._unsafeUnwrapErr()).toBe(failure);
  });
});
