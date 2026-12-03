import { errAsync, okAsync } from 'neverthrow';
import {
  PaymentGatewayRefusedError,
  PaymentRejectedError,
  PaymentResultUnknownError,
} from '@modules/payments/domain/errors/payment.errors';
import { IPaymentGatewayPort } from '@modules/payments/domain/port/payment-gateway.port';
import { ProductOutOfStockError } from '@modules/products/domain/errors/product.errors';
import { UnexpectedError } from '@modules/shared/domain/errors/unexpected.error';
import {
  ICreateTransaction,
  ITransaction,
} from '@modules/transactions/domain/entity/transaction.entity';
import { ITransactionPort } from '@modules/transactions/domain/port/transaction.port';
import { CreateTransactionUseCase } from '.';

describe('CreateTransactionUseCase', () => {
  const fees = { baseFeeInCents: 100, deliveryFeeInCents: 200 };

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

  const request: ICreateTransaction = {
    uuid: 'tx-1',
    productUuid: 'product-1',
    cardToken: 'tok',
    termsToken: 'terms',
    personalDataToken: 'personal',
    customer: {
      firstName: 'Ana',
      lastName: 'Prueba',
      email: 'test@example.com',
      phone: '3000000000',
    },
    delivery: { address: 'Calle 1', department: 'Antioquia', city: 'Medellín' },
  };

  const pendingPayment = {
    id: 'gateway-1',
    reference: 'tx-1',
    status: 'PENDING' as const,
    amountInCents: 1300,
  };

  let transactionPort: jest.Mocked<ITransactionPort>;
  let paymentGateway: jest.Mocked<IPaymentGatewayPort>;
  let useCase: CreateTransactionUseCase;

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

    transactionPort.create.mockReturnValue(
      okAsync({ transaction: pendingTransaction, isNew: true }),
    );
    transactionPort.setGatewayId.mockReturnValue(okAsync(undefined));
    transactionPort.finalize.mockImplementation((_uuid, status) =>
      okAsync({
        ...pendingTransaction,
        status,
        deliveryStatus: status === 'APPROVED' ? 'ASSIGNED' : 'CANCELLED',
      }),
    );
    paymentGateway.createPayment.mockReturnValue(okAsync(pendingPayment));

    useCase = new CreateTransactionUseCase(
      transactionPort,
      paymentGateway,
      fees,
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('charges the total using the transaction as reference', async () => {
    const result = await useCase.execute(request);

    expect(paymentGateway.createPayment).toHaveBeenCalledWith(
      expect.objectContaining({ reference: 'tx-1', amountInCents: 1300 }),
    );
    expect(transactionPort.setGatewayId).toHaveBeenCalledWith(
      'tx-1',
      'gateway-1',
    );
    expect(transactionPort.finalize).not.toHaveBeenCalled();
    expect(result._unsafeUnwrap().gatewayId).toBe('gateway-1');
  });

  it('leaves an approved payment for the scheduler to confirm', async () => {
    paymentGateway.createPayment.mockReturnValue(
      okAsync({ ...pendingPayment, status: 'APPROVED' }),
    );

    const result = await useCase.execute(request);

    expect(transactionPort.finalize).not.toHaveBeenCalled();
    expect(result._unsafeUnwrap()).toEqual(
      expect.objectContaining({ status: 'PENDING', gatewayId: 'gateway-1' }),
    );
  });

  it('does not charge twice when the transaction already exists', async () => {
    transactionPort.create.mockReturnValue(
      okAsync({ transaction: pendingTransaction, isNew: false }),
    );

    const result = await useCase.execute(request);

    expect(paymentGateway.createPayment).not.toHaveBeenCalled();
    expect(result._unsafeUnwrap()).toEqual(pendingTransaction);
  });

  it('does not charge when the product is out of stock', async () => {
    const outOfStock = new ProductOutOfStockError('product-1');
    transactionPort.create.mockReturnValue(errAsync(outOfStock));

    const result = await useCase.execute(request);

    expect(paymentGateway.createPayment).not.toHaveBeenCalled();
    expect(result._unsafeUnwrapErr()).toBe(outOfStock);
  });

  it('keeps the transaction pending when the gateway result is unknown', async () => {
    paymentGateway.createPayment.mockReturnValue(
      errAsync(new PaymentResultUnknownError()),
    );

    const result = await useCase.execute(request);

    expect(transactionPort.finalize).not.toHaveBeenCalled();
    expect(result._unsafeUnwrap().status).toBe('PENDING');
  });

  it('ends in error when the gateway rejects the payment data', async () => {
    paymentGateway.createPayment.mockReturnValue(
      errAsync(new PaymentRejectedError()),
    );

    const result = await useCase.execute(request);

    expect(transactionPort.finalize).toHaveBeenCalledWith('tx-1', 'ERROR');
    expect(result._unsafeUnwrap().status).toBe('ERROR');
  });

  it('ends in error when the gateway refuses the request', async () => {
    paymentGateway.createPayment.mockReturnValue(
      errAsync(new PaymentGatewayRefusedError()),
    );

    await useCase.execute(request);

    expect(transactionPort.finalize).toHaveBeenCalledWith('tx-1', 'ERROR');
  });

  it('reports an unexpected gateway failure without closing the transaction', async () => {
    const unexpected = new UnexpectedError(new TypeError('bug'));
    paymentGateway.createPayment.mockReturnValue(errAsync(unexpected));

    const result = await useCase.execute(request);

    expect(transactionPort.finalize).not.toHaveBeenCalled();
    expect(result._unsafeUnwrapErr()).toBe(unexpected);
  });

  it('reports a failure while saving the gateway id', async () => {
    const unexpected = new UnexpectedError(new Error('db down'));
    transactionPort.setGatewayId.mockReturnValue(errAsync(unexpected));

    const result = await useCase.execute(request);

    expect(result._unsafeUnwrapErr()).toBe(unexpected);
  });
});
