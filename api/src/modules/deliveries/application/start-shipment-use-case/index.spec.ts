import { errAsync, okAsync } from 'neverthrow';
import { IShipmentQueuePort } from '@modules/deliveries/domain/port/shipment-queue.port';
import { UnexpectedError } from '@modules/shared/domain/errors/unexpected.error';
import { StartShipmentUseCase } from '.';

describe('StartShipmentUseCase', () => {
  let shipmentQueue: jest.Mocked<IShipmentQueuePort>;
  let useCase: StartShipmentUseCase;

  beforeEach(() => {
    shipmentQueue = { enqueue: jest.fn() };
    shipmentQueue.enqueue.mockReturnValue(okAsync(undefined));
    useCase = new StartShipmentUseCase(shipmentQueue);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('asks the carrier to pick up an assigned delivery', async () => {
    const result = await useCase.execute({
      transactionUuid: 'tx-1',
      deliveryStatus: 'ASSIGNED',
    });

    expect(shipmentQueue.enqueue).toHaveBeenCalledWith({
      transactionUuid: 'tx-1',
      from: 'ASSIGNED',
      to: 'PICKED_UP',
    });
    expect(result.isOk()).toBe(true);
  });

  it('does nothing for a delivery that will not ship', async () => {
    await useCase.execute({
      transactionUuid: 'tx-1',
      deliveryStatus: 'CANCELLED',
    });

    expect(shipmentQueue.enqueue).not.toHaveBeenCalled();
  });

  it('does not fail the payment when the queue is down', async () => {
    shipmentQueue.enqueue.mockReturnValue(
      errAsync(new UnexpectedError(new Error('queue down'))),
    );

    const result = await useCase.execute({
      transactionUuid: 'tx-1',
      deliveryStatus: 'ASSIGNED',
    });

    expect(result.isOk()).toBe(true);
  });
});
