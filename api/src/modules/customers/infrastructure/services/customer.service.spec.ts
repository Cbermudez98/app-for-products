import { DataSource } from 'typeorm';
import { CustomerNotFoundError } from '@modules/customers/domain/errors/customer.errors';
import { UnexpectedError } from '@modules/shared/domain/errors/unexpected.error';
import { TransactionEntity } from '@modules/transactions/infrastructure/entity/transaction.entity';
import { CustomerService } from './customer.service';

describe('CustomerService', () => {
  let findOne: jest.Mock;
  let service: CustomerService;

  beforeEach(() => {
    findOne = jest.fn();
    const dataSource = { manager: { findOne } };
    service = new CustomerService(dataSource as unknown as DataSource);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('returns the customer of the transaction without its id', async () => {
    findOne.mockResolvedValue({
      uuid: 'tx-1',
      customer: {
        uuid: 'customer-1',
        firstName: 'Ana',
        lastName: 'Prueba',
        email: 'ana@example.com',
        phone: '3001234567',
      },
    });

    const result = await service.findByTransaction('tx-1');

    expect(findOne).toHaveBeenCalledWith(TransactionEntity, {
      where: { uuid: 'tx-1' },
      relations: { customer: true },
    });
    expect(result._unsafeUnwrap()).toEqual({
      firstName: 'Ana',
      lastName: 'Prueba',
      email: 'ana@example.com',
      phone: '3001234567',
    });
  });

  it('reports a transaction that does not exist', async () => {
    findOne.mockResolvedValue(null);

    const result = await service.findByTransaction('tx-1');

    expect(result._unsafeUnwrapErr()).toBeInstanceOf(CustomerNotFoundError);
  });

  it('reports a database failure as an unexpected error', async () => {
    findOne.mockRejectedValue(new Error('db down'));

    const result = await service.findByTransaction('tx-1');

    expect(result._unsafeUnwrapErr()).toBeInstanceOf(UnexpectedError);
  });
});
