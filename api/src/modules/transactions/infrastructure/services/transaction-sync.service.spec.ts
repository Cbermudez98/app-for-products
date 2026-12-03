import { Logger } from '@nestjs/common';
import { errAsync, okAsync } from 'neverthrow';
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
    jest.spyOn(Logger.prototype, 'error').mockImplementation();
    jest.spyOn(Logger.prototype, 'warn').mockImplementation();
    service = new TransactionSyncService(transactionPort, syncTransaction);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('validates every pending payment with the gateway', async () => {
    await service.run();

    expect(syncTransaction.execute).toHaveBeenCalledTimes(2);
    expect(syncTransaction.execute).toHaveBeenCalledWith(pendingTransaction);
  });

  it('keeps validating the rest when one payment fails', async () => {
    syncTransaction.execute
      .mockReturnValueOnce(errAsync(new PaymentResultUnknownError()))
      .mockReturnValueOnce(okAsync(pendingTransaction));

    await service.run();

    expect(syncTransaction.execute).toHaveBeenCalledTimes(2);
    expect(Logger.prototype.warn).toHaveBeenCalledWith(
      'tx-1: The payment gateway did not give a valid response',
    );
  });

  it('logs when the pending payments cannot be read', async () => {
    transactionPort.findPending.mockReturnValue(
      errAsync(new UnexpectedError(new Error('db down'))),
    );

    await service.run();

    expect(syncTransaction.execute).not.toHaveBeenCalled();
    expect(Logger.prototype.error).toHaveBeenCalled();
  });
});
