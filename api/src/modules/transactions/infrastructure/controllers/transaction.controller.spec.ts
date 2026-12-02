import { okAsync } from 'neverthrow';
import { IUseCasePort } from '@modules/core/application/ports/user-case.port';
import {
  ICreateTransaction,
  ITransaction,
} from '@modules/transactions/domain/entity/transaction.entity';
import { CreateTransactionDto } from '../dto/create-transaction.dto';
import { TransactionController } from './transaction.controller';

describe('TransactionController', () => {
  const fees = { baseFeeInCents: 300000, deliveryFeeInCents: 1000000 };

  const transaction: ITransaction = {
    uuid: 'tx-1',
    productUuid: 'product-1',
    status: 'PENDING',
    deliveryStatus: 'PENDING',
    gatewayId: null,
    productAmountInCents: 1000,
    baseFeeInCents: 300000,
    deliveryFeeInCents: 1000000,
    totalInCents: 1301000,
    createdAt: new Date(),
  };

  let createTransaction: jest.Mocked<
    IUseCasePort<ICreateTransaction, ITransaction>
  >;
  let getTransaction: jest.Mocked<IUseCasePort<string, ITransaction>>;
  let controller: TransactionController;

  beforeEach(() => {
    createTransaction = { execute: jest.fn() };
    getTransaction = { execute: jest.fn() };
    controller = new TransactionController(
      createTransaction,
      getTransaction,
      fees,
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('returns the configured fees', () => {
    expect(controller.getFees()).toEqual(fees);
  });

  it('creates a transaction from the request body', async () => {
    const body = { uuid: 'tx-1' } as CreateTransactionDto;
    createTransaction.execute.mockReturnValue(okAsync(transaction));

    const result = await controller.createTransaction(body);

    expect(createTransaction.execute).toHaveBeenCalledWith(body);
    expect(result._unsafeUnwrap()).toEqual(transaction);
  });

  it('returns a transaction by its uuid', async () => {
    getTransaction.execute.mockReturnValue(okAsync(transaction));

    const result = await controller.getTransaction('tx-1');

    expect(getTransaction.execute).toHaveBeenCalledWith('tx-1');
    expect(result._unsafeUnwrap()).toEqual(transaction);
  });
});
