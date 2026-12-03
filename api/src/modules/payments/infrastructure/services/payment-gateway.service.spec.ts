import { errAsync, okAsync } from 'neverthrow';
import { PaymentResultUnknownError } from '@modules/payments/domain/errors/payment.errors';
import { IPaymentClientPort } from '@modules/payments/domain/port/payment-client.port';
import { PaymentGatewayService } from './payment-gateway.service';

describe('PaymentGatewayService', () => {
  const gatewayTransaction = {
    id: 'gateway-1',
    reference: 'tx-1',
    status: 'APPROVED',
    amount_in_cents: 30000,
  };

  const payment = {
    id: 'gateway-1',
    reference: 'tx-1',
    status: 'APPROVED',
    amountInCents: 30000,
  };

  let paymentClient: jest.Mocked<IPaymentClientPort>;
  let service: PaymentGatewayService;

  beforeEach(() => {
    paymentClient = { request: jest.fn(), sign: jest.fn() };
    paymentClient.sign.mockReturnValue(okAsync('signature'));
    service = new PaymentGatewayService(paymentClient);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('maps the contracts of the merchant', async () => {
    paymentClient.request.mockReturnValue(
      okAsync({
        presigned_acceptance: {
          acceptance_token: 'terms-token',
          permalink: 'https://terms.test',
        },
        presigned_personal_data_auth: {
          acceptance_token: 'data-token',
          permalink: 'https://data.test',
        },
      }),
    );

    const result = await service.getAcceptance();

    expect(paymentClient.request).toHaveBeenCalledWith({
      path: '/merchants/info',
      auth: 'merchant',
    });
    expect(result._unsafeUnwrap()).toEqual({
      terms: { token: 'terms-token', url: 'https://terms.test' },
      personalData: { token: 'data-token', url: 'https://data.test' },
    });
  });

  it('returns the key to encrypt cards', async () => {
    paymentClient.request.mockReturnValue(
      okAsync({ publicKey: 'PUBLIC KEY', other: 'ignored' }),
    );

    const result = await service.getEncryptionKey();

    expect(result._unsafeUnwrap()).toEqual({ publicKey: 'PUBLIC KEY' });
  });

  it('creates a signed card payment in one installment', async () => {
    paymentClient.request.mockReturnValue(okAsync(gatewayTransaction));

    const result = await service.createPayment({
      reference: 'tx-1',
      amountInCents: 30000,
      cardToken: 'tok',
      email: 'test@example.com',
      termsToken: 'terms-token',
      personalDataToken: 'data-token',
    });

    expect(paymentClient.sign).toHaveBeenCalledWith({
      reference: 'tx-1',
      amountInCents: 30000,
      currency: 'COP',
    });
    expect(paymentClient.request).toHaveBeenCalledWith({
      path: '/transactions',
      auth: 'private',
      method: 'POST',
      body: {
        acceptance_token: 'terms-token',
        accept_personal_auth: 'data-token',
        amount_in_cents: 30000,
        currency: 'COP',
        customer_email: 'test@example.com',
        reference: 'tx-1',
        signature: 'signature',
        payment_method: { type: 'CARD', token: 'tok', installments: 1 },
      },
    });
    expect(result._unsafeUnwrap()).toEqual(payment);
  });

  it('looks up a payment by its gateway id', async () => {
    paymentClient.request.mockReturnValue(okAsync(gatewayTransaction));

    const result = await service.getPayment('gateway 1');

    expect(paymentClient.request).toHaveBeenCalledWith({
      path: '/transactions/gateway%201',
      auth: 'private',
    });
    expect(result._unsafeUnwrap()).toEqual(payment);
  });

  it('finds a payment by its reference', async () => {
    paymentClient.request.mockReturnValue(okAsync([gatewayTransaction]));

    const result = await service.findByReference('tx-1');

    expect(paymentClient.request).toHaveBeenCalledWith({
      path: '/transactions?reference=tx-1',
      auth: 'private',
    });
    expect(result._unsafeUnwrap()).toEqual(payment);
  });

  it('returns null when no payment has the reference', async () => {
    paymentClient.request.mockReturnValue(okAsync([]));

    const result = await service.findByReference('tx-1');

    expect(result._unsafeUnwrap()).toBeNull();
  });

  it('passes on the errors of the gateway', async () => {
    const unknown = new PaymentResultUnknownError();
    paymentClient.request.mockReturnValue(errAsync(unknown));

    const result = await service.getPayment('gateway-1');

    expect(result._unsafeUnwrapErr()).toBe(unknown);
  });
});
