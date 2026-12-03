import { errAsync, okAsync } from 'neverthrow';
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
  let useCase: GetTransactionUseCase;

  beforeEach(() => {
    transactionPort = {
      create: jest.fn(),
      findById: jest.fn(),
      findPending: jest.fn(),
      setGatewayId: jest.fn(),
      finalize: jest.fn(),
    };
    transactionPort.findById.mockReturnValue(okAsync(pendingTransaction));

    useCase = new GetTransactionUseCase(transactionPort);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('returns the stored transaction without asking the gateway', async () => {
    const result = await useCase.execute('tx-1');

    expect(transactionPort.findById).toHaveBeenCalledWith('tx-1');
    expect(transactionPort.finalize).not.toHaveBeenCalled();
    expect(result._unsafeUnwrap()).toEqual(pendingTransaction);
  });

  it('reports a transaction that does not exist', async () => {
    const notFound = new TransactionNotFoundError('tx-1');
    transactionPort.findById.mockReturnValue(errAsync(notFound));

    const result = await useCase.execute('tx-1');

    expect(result._unsafeUnwrapErr()).toBe(notFound);
  });
});
