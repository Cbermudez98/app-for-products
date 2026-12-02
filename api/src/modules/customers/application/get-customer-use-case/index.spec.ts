import { errAsync, okAsync } from 'neverthrow';
import { CustomerNotFoundError } from '@modules/customers/domain/errors/customer.errors';
import { ICustomerPort } from '@modules/customers/domain/port/customer.port';
import { GetCustomerUseCase } from '.';

describe('GetCustomerUseCase', () => {
  const customer = {
    firstName: 'Ana',
    lastName: 'Prueba',
    email: 'ana@example.com',
    phone: '3001234567',
  };

  let customerPort: jest.Mocked<ICustomerPort>;
  let useCase: GetCustomerUseCase;

  beforeEach(() => {
    customerPort = { findByTransaction: jest.fn() };
    customerPort.findByTransaction.mockReturnValue(okAsync(customer));

    useCase = new GetCustomerUseCase(customerPort);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('returns the customer of the transaction with masked contact data', async () => {
    const result = await useCase.execute('tx-1');

    expect(customerPort.findByTransaction).toHaveBeenCalledWith('tx-1');
    expect(result._unsafeUnwrap()).toEqual({
      firstName: 'Ana',
      lastName: 'Prueba',
      email: 'an***@example.com',
      phone: '******4567',
    });
  });

  it('reports when the transaction has no customer', async () => {
    const notFound = new CustomerNotFoundError('tx-1');
    customerPort.findByTransaction.mockReturnValue(errAsync(notFound));

    const result = await useCase.execute('tx-1');

    expect(result._unsafeUnwrapErr()).toBe(notFound);
  });
});
