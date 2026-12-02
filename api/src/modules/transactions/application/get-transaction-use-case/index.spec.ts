import { errAsync, okAsync } from 'neverthrow';
import { IUseCasePort } from '@modules/core/application/ports/user-case.port';
import { ITransaction } from '@modules/transactions/domain/entity/transaction.entity';
import { TransactionNotFoundError } from '@modules/transactions/domain/errors/transaction.errors';
import { ITransactionPort } from '@modules/transactions/domain/port/transaction.port';
import { GetTransactionUseCase } from '.';

describe('GetTransactionUseCase', () => {
  const pendingTransaction: ITransaction = {
    uuid: 'tx-1',
    productUuid: 'product-1',
    status: 'PENDING',
    deliveryStatus: 'PENDING',
    gatewayId: null,
    productAmountInCents: 1000,
    baseFeeInCents: 100,
    deliveryFeeInCents: 200,
    totalInCents: 1300,
    createdAt: new Date(),
  };

  let transactionPort: jest.Mocked<ITransactionPort>;
  let syncTransaction: jest.Mocked<IUseCasePort<ITransaction, ITransaction>>;
  let useCase: GetTransactionUseCase;

  beforeEach(() => {
    transactionPort = {
      create: jest.fn(),
      findById: jest.fn(),
      findPending: jest.fn(),
      setGatewayId: jest.fn(),
      finalize: jest.fn(),
    };
    syncTransaction = { execute: jest.fn() };

    transactionPort.findById.mockReturnValue(okAsync(pendingTransaction));
    syncTransaction.execute.mockReturnValue(
      okAsync({ ...pendingTransaction, status: 'APPROVED' }),
    );

    useCase = new GetTransactionUseCase(transactionPort, syncTransaction);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('returns the transaction synchronized with the gateway', async () => {
    const result = await useCase.execute('tx-1');

    expect(transactionPort.findById).toHaveBeenCalledWith('tx-1');
    expect(syncTransaction.execute).toHaveBeenCalledWith(pendingTransaction);
    expect(result._unsafeUnwrap().status).toBe('APPROVED');
  });

  it('does not sync a transaction that does not exist', async () => {
    const notFound = new TransactionNotFoundError('tx-1');
    transactionPort.findById.mockReturnValue(errAsync(notFound));

    const result = await useCase.execute('tx-1');

    expect(syncTransaction.execute).not.toHaveBeenCalled();
    expect(result._unsafeUnwrapErr()).toBe(notFound);
  });
});
