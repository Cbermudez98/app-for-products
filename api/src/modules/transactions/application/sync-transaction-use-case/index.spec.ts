import { errAsync, okAsync } from 'neverthrow';
import { IUseCasePort } from '@modules/core/application/ports/user-case.port';
import { IShipmentCandidate } from '@modules/deliveries/domain/entity/delivery.entity';
import { PaymentResultUnknownError } from '@modules/payments/domain/errors/payment.errors';
import { IPaymentGatewayPort } from '@modules/payments/domain/port/payment-gateway.port';
import { ITransaction } from '@modules/transactions/domain/entity/transaction.entity';
import { ITransactionPort } from '@modules/transactions/domain/port/transaction.port';
import { PAYMENT_TIMEOUT_MS, SyncTransactionUseCase } from '.';

describe('SyncTransactionUseCase', () => {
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

  const chargedTransaction: ITransaction = {
    ...pendingTransaction,
    gatewayId: 'gateway-1',
  };

  const approvedPayment = {
    id: 'gateway-1',
    reference: 'tx-1',
    status: 'APPROVED' as const,
    amountInCents: 1300,
  };

  let transactionPort: jest.Mocked<ITransactionPort>;
  let paymentGateway: jest.Mocked<IPaymentGatewayPort>;
  let startShipment: jest.Mocked<IUseCasePort<IShipmentCandidate, void>>;
  let useCase: SyncTransactionUseCase;

  beforeEach(() => {
    transactionPort = {
      create: jest.fn(),
      findById: jest.fn(),
      findPending: jest.fn(),
      setGatewayId: jest.fn(),
      finalize: jest.fn(),
    };
    paymentGateway = {
      getAcceptance: jest.fn(),
      getEncryptionKey: jest.fn(),
      createPayment: jest.fn(),
      getPayment: jest.fn(),
      findByReference: jest.fn(),
    };

    startShipment = { execute: jest.fn() };
    startShipment.execute.mockReturnValue(okAsync(undefined));
    transactionPort.setGatewayId.mockReturnValue(okAsync(undefined));
    transactionPort.finalize.mockImplementation((_uuid, status) =>
      okAsync({
        ...pendingTransaction,
        status,
        deliveryStatus: status === 'APPROVED' ? 'ASSIGNED' : 'CANCELLED',
      }),
    );

    useCase = new SyncTransactionUseCase(
      transactionPort,
      paymentGateway,
      startShipment,
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('finalizes an approved payment', async () => {
    paymentGateway.getPayment.mockReturnValue(okAsync(approvedPayment));

    const result = await useCase.execute(chargedTransaction);

    expect(paymentGateway.getPayment).toHaveBeenCalledWith('gateway-1');
    expect(transactionPort.setGatewayId).not.toHaveBeenCalled();
    expect(transactionPort.finalize).toHaveBeenCalledWith('tx-1', 'APPROVED');
    expect(result._unsafeUnwrap().status).toBe('APPROVED');
    expect(startShipment.execute).toHaveBeenCalledWith({
      transactionUuid: 'tx-1',
      deliveryStatus: 'ASSIGNED',
    });
  });

  it('finalizes a declined payment', async () => {
    paymentGateway.getPayment.mockReturnValue(
      okAsync({ ...approvedPayment, status: 'DECLINED' }),
    );

    await useCase.execute(chargedTransaction);

    expect(transactionPort.finalize).toHaveBeenCalledWith('tx-1', 'DECLINED');
  });

  it('keeps waiting while the gateway is still processing', async () => {
    paymentGateway.getPayment.mockReturnValue(
      okAsync({ ...approvedPayment, status: 'PENDING' }),
    );

    const result = await useCase.execute(chargedTransaction);

    expect(transactionPort.finalize).not.toHaveBeenCalled();
    expect(result._unsafeUnwrap().status).toBe('PENDING');
  });

  it('ends in error when the gateway takes more than five minutes', async () => {
    paymentGateway.getPayment.mockReturnValue(
      okAsync({ ...approvedPayment, status: 'PENDING' }),
    );

    const result = await useCase.execute({
      ...chargedTransaction,
      createdAt: new Date(Date.now() - PAYMENT_TIMEOUT_MS - 1000),
    });

    expect(PAYMENT_TIMEOUT_MS).toBe(5 * 60 * 1000);
    expect(transactionPort.finalize).toHaveBeenCalledWith('tx-1', 'ERROR');
    expect(startShipment.execute).not.toHaveBeenCalled();
    expect(result._unsafeUnwrap().status).toBe('ERROR');
  });

  it('ignores a transaction that already ended', async () => {
    const result = await useCase.execute({
      ...pendingTransaction,
      status: 'APPROVED',
    });

    expect(paymentGateway.getPayment).not.toHaveBeenCalled();
    expect(paymentGateway.findByReference).not.toHaveBeenCalled();
    expect(result._unsafeUnwrap().status).toBe('APPROVED');
  });

  it('recovers the payment by reference when the gateway id was not saved', async () => {
    paymentGateway.findByReference.mockReturnValue(okAsync(approvedPayment));

    await useCase.execute(pendingTransaction);

    expect(paymentGateway.findByReference).toHaveBeenCalledWith('tx-1');
    expect(transactionPort.setGatewayId).toHaveBeenCalledWith(
      'tx-1',
      'gateway-1',
    );
    expect(transactionPort.finalize).toHaveBeenCalledWith('tx-1', 'APPROVED');
  });

  it('waits for a recent payment that the gateway does not know yet', async () => {
    paymentGateway.findByReference.mockReturnValue(okAsync(null));

    const result = await useCase.execute(pendingTransaction);

    expect(transactionPort.finalize).not.toHaveBeenCalled();
    expect(result._unsafeUnwrap().status).toBe('PENDING');
  });

  it('ends in error when the gateway never registered the payment', async () => {
    paymentGateway.findByReference.mockReturnValue(okAsync(null));
    await useCase.execute({
      ...pendingTransaction,
      createdAt: new Date(Date.now() - PAYMENT_TIMEOUT_MS - 1000),
    });

    expect(transactionPort.finalize).toHaveBeenCalledWith('tx-1', 'ERROR');
  });

  it('reports when the gateway cannot be reached', async () => {
    const unknown = new PaymentResultUnknownError();
    paymentGateway.findByReference.mockReturnValue(errAsync(unknown));

    const result = await useCase.execute(pendingTransaction);

    expect(transactionPort.finalize).not.toHaveBeenCalled();
    expect(result._unsafeUnwrapErr()).toBe(unknown);
  });
});
