import { errAsync, okAsync } from 'neverthrow';
import { PaymentResultUnknownError } from '@modules/payments/domain/errors/payment.errors';
import { IPaymentGatewayPort } from '@modules/payments/domain/port/payment-gateway.port';
import { GetAcceptanceUseCase } from '.';

describe('GetAcceptanceUseCase', () => {
  const acceptance = {
    terms: { token: 'terms-token', url: 'https://terms.test' },
    personalData: { token: 'data-token', url: 'https://data.test' },
  };

  let paymentGateway: jest.Mocked<IPaymentGatewayPort>;
  let useCase: GetAcceptanceUseCase;

  beforeEach(() => {
    paymentGateway = {
      getAcceptance: jest.fn(),
      getEncryptionKey: jest.fn(),
      createPayment: jest.fn(),
      getPayment: jest.fn(),
      findByReference: jest.fn(),
    };
    useCase = new GetAcceptanceUseCase(paymentGateway);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('returns the contracts the customer must accept', async () => {
    paymentGateway.getAcceptance.mockReturnValue(okAsync(acceptance));

    const result = await useCase.execute();

    expect(result._unsafeUnwrap()).toEqual(acceptance);
  });

  it('reports when the gateway does not answer', async () => {
    const unknown = new PaymentResultUnknownError();
    paymentGateway.getAcceptance.mockReturnValue(errAsync(unknown));

    const result = await useCase.execute();

    expect(result._unsafeUnwrapErr()).toBe(unknown);
  });
});
