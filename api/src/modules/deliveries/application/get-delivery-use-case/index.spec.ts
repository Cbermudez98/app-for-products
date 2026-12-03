import { errAsync, okAsync } from 'neverthrow';
import { IDeliveryDetail } from '@modules/deliveries/domain/entity/delivery.entity';
import { DeliveryNotFoundError } from '@modules/deliveries/domain/errors/delivery.errors';
import { IDeliveryPort } from '@modules/deliveries/domain/port/delivery.port';
import { GetDeliveryUseCase } from '.';

describe('GetDeliveryUseCase', () => {
  const delivery: IDeliveryDetail = {
    transactionUuid: 'tx-1',
    productUuid: 'product-1',
    status: 'ASSIGNED',
    address: 'Calle 1',
    department: 'Antioquia',
    city: 'Medellín',
    carrier: null,
    events: [],
  };

  let deliveryPort: jest.Mocked<IDeliveryPort>;
  let useCase: GetDeliveryUseCase;

  beforeEach(() => {
    deliveryPort = {
      findByTransaction: jest.fn(),
      advance: jest.fn(),
      failStalled: jest.fn(),
    };
    deliveryPort.findByTransaction.mockReturnValue(okAsync(delivery));

    useCase = new GetDeliveryUseCase(deliveryPort);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('returns the delivery of the transaction', async () => {
    const result = await useCase.execute('tx-1');

    expect(deliveryPort.findByTransaction).toHaveBeenCalledWith('tx-1');
    expect(result._unsafeUnwrap()).toEqual(delivery);
  });

  it('reports when the transaction has no delivery', async () => {
    const notFound = new DeliveryNotFoundError('tx-1');
    deliveryPort.findByTransaction.mockReturnValue(errAsync(notFound));

    const result = await useCase.execute('tx-1');

    expect(result._unsafeUnwrapErr()).toBe(notFound);
  });
});
