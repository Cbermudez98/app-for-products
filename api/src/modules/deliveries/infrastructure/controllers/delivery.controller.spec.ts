import { okAsync } from 'neverthrow';
import { IUseCasePort } from '@modules/core/application/ports/user-case.port';
import { IDeliveryDetail } from '@modules/deliveries/domain/entity/delivery.entity';
import { DeliveryController } from './delivery.controller';

describe('DeliveryController', () => {
  let getDelivery: jest.Mocked<IUseCasePort<string, IDeliveryDetail>>;
  let controller: DeliveryController;

  beforeEach(() => {
    getDelivery = { execute: jest.fn() };
    controller = new DeliveryController(getDelivery);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('returns the delivery of the transaction', async () => {
    const delivery: IDeliveryDetail = {
      transactionUuid: 'tx-1',
      productUuid: null,
      status: 'PENDING',
      address: 'Calle 1',
      department: 'Antioquia',
      city: 'Medellín',
      carrier: null,
      events: [],
    };
    getDelivery.execute.mockReturnValue(okAsync(delivery));

    const result = await controller.getDelivery('tx-1');

    expect(getDelivery.execute).toHaveBeenCalledWith('tx-1');
    expect(result._unsafeUnwrap()).toEqual(delivery);
  });
});
