import { okAsync } from 'neverthrow';
import { IUseCasePort } from '@modules/core/application/ports/user-case.port';
import { ICustomer } from '@modules/customers/domain/entity/customer.entity';
import { CustomerController } from './customer.controller';

describe('CustomerController', () => {
  let getCustomer: jest.Mocked<IUseCasePort<string, ICustomer>>;
  let controller: CustomerController;

  beforeEach(() => {
    getCustomer = { execute: jest.fn() };
    controller = new CustomerController(getCustomer);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('returns the customer of the transaction', async () => {
    const customer = {
      firstName: 'Ana',
      lastName: 'Prueba',
      email: 'an***@example.com',
      phone: '******4567',
    };
    getCustomer.execute.mockReturnValue(okAsync(customer));

    const result = await controller.getCustomer('tx-1');

    expect(getCustomer.execute).toHaveBeenCalledWith('tx-1');
    expect(result._unsafeUnwrap()).toEqual(customer);
  });
});
