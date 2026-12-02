import { DataSource } from 'typeorm';
import { DeliveryNotFoundError } from '@modules/deliveries/domain/errors/delivery.errors';
import { UnexpectedError } from '@modules/shared/domain/errors/unexpected.error';
import { DeliveryEntity } from '../entity/delivery.entity';
import { DeliveryService } from './delivery.service';

describe('DeliveryService', () => {
  let findOne: jest.Mock;
  let service: DeliveryService;

  beforeEach(() => {
    findOne = jest.fn();
    const dataSource = { manager: { findOne } };
    service = new DeliveryService(dataSource as unknown as DataSource);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('returns the delivery of the transaction', async () => {
    findOne.mockResolvedValue({
      uuid: 'delivery-1',
      transactionUuid: 'tx-1',
      productUuid: 'product-1',
      status: 'ASSIGNED',
      address: 'Calle 1',
      department: 'Antioquia',
      city: 'Medellín',
    });

    const result = await service.findByTransaction('tx-1');

    expect(findOne).toHaveBeenCalledWith(DeliveryEntity, {
      where: { transactionUuid: 'tx-1' },
    });
    expect(result._unsafeUnwrap()).toEqual({
      transactionUuid: 'tx-1',
      productUuid: 'product-1',
      status: 'ASSIGNED',
      address: 'Calle 1',
      department: 'Antioquia',
      city: 'Medellín',
    });
  });

  it('reports a transaction without delivery', async () => {
    findOne.mockResolvedValue(null);

    const result = await service.findByTransaction('tx-1');

    expect(result._unsafeUnwrapErr()).toBeInstanceOf(DeliveryNotFoundError);
  });

  it('reports a database failure as an unexpected error', async () => {
    findOne.mockRejectedValue(new Error('db down'));

    const result = await service.findByTransaction('tx-1');

    expect(result._unsafeUnwrapErr()).toBeInstanceOf(UnexpectedError);
  });
});
