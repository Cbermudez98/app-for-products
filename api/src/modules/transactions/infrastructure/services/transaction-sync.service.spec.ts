import { Logger } from '@nestjs/common';
import { errAsync, ok, okAsync, ResultAsync } from 'neverthrow';
import { IUseCasePort } from '@modules/core/application/ports/user-case.port';
import { PaymentResultUnknownError } from '@modules/payments/domain/errors/payment.errors';
import { UnexpectedError } from '@modules/shared/domain/errors/unexpected.error';
import { ITransaction } from '@modules/transactions/domain/entity/transaction.entity';
import { ITransactionPort } from '@modules/transactions/domain/port/transaction.port';
import { TransactionSyncService } from './transaction-sync.service';

describe('TransactionSyncService', () => {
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
  let service: TransactionSyncService;

  beforeEach(() => {
    jest.useFakeTimers();
    transactionPort = {
      create: jest.fn(),
      findById: jest.fn(),
      findPending: jest.fn(),
      setGatewayId: jest.fn(),
      finalize: jest.fn(),
    };
    syncTransaction = { execute: jest.fn() };
    transactionPort.findPending.mockReturnValue(
      okAsync([pendingTransaction, { ...pendingTransaction, uuid: 'tx-2' }]),
    );
    syncTransaction.execute.mockReturnValue(okAsync(pendingTransaction));
    service = new TransactionSyncService(transactionPort, syncTransaction);
    jest.spyOn(Logger.prototype, 'error').mockImplementation();
    jest.spyOn(Logger.prototype, 'warn').mockImplementation();
  });

  afterEach(() => {
    service.onModuleDestroy();
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('syncs every pending transaction every 30 seconds', async () => {
    service.onModuleInit();

    await jest.advanceTimersByTimeAsync(30_000);

    expect(syncTransaction.execute).toHaveBeenCalledTimes(2);
    expect(syncTransaction.execute).toHaveBeenCalledWith(pendingTransaction);
  });

  it('does nothing before the first interval', async () => {
    service.onModuleInit();

    await jest.advanceTimersByTimeAsync(29_000);

    expect(transactionPort.findPending).not.toHaveBeenCalled();
  });

  it('keeps syncing the rest when one transaction fails', async () => {
    syncTransaction.execute
      .mockReturnValueOnce(errAsync(new PaymentResultUnknownError()))
      .mockReturnValueOnce(okAsync(pendingTransaction));
    service.onModuleInit();

    await jest.advanceTimersByTimeAsync(30_000);

    expect(syncTransaction.execute).toHaveBeenCalledTimes(2);
    expect(Logger.prototype.warn).toHaveBeenCalledWith(
      'tx-1: The payment gateway did not give a valid response',
    );
  });

  it('logs when the pending transactions cannot be read', async () => {
    transactionPort.findPending.mockReturnValue(
      errAsync(new UnexpectedError(new Error('db down'))),
    );
    service.onModuleInit();

    await jest.advanceTimersByTimeAsync(30_000);

    expect(syncTransaction.execute).not.toHaveBeenCalled();
    expect(Logger.prototype.error).toHaveBeenCalled();
  });

  it('does not start a new round while the previous one is running', async () => {
    let finishRound: () => void = () => undefined;
    transactionPort.findPending.mockReturnValue(
      new ResultAsync(
        new Promise((resolve) => {
          finishRound = () => resolve(ok([pendingTransaction]));
        }),
      ),
    );
    service.onModuleInit();

    await jest.advanceTimersByTimeAsync(60_000);

    expect(transactionPort.findPending).toHaveBeenCalledTimes(1);
    finishRound();
  });

  it('stops syncing when the module is destroyed', async () => {
    service.onModuleInit();
    service.onModuleDestroy();

    await jest.advanceTimersByTimeAsync(60_000);

    expect(transactionPort.findPending).not.toHaveBeenCalled();
  });
});
