import { okAsync } from 'neverthrow';
import { IPaymentGatewayPort } from '@modules/payments/domain/port/payment-gateway.port';
import { GetEncryptionKeyUseCase } from '.';

describe('GetEncryptionKeyUseCase', () => {
  let paymentGateway: jest.Mocked<IPaymentGatewayPort>;
  let useCase: GetEncryptionKeyUseCase;

  beforeEach(() => {
    paymentGateway = {
      getAcceptance: jest.fn(),
      getEncryptionKey: jest.fn(),
      createPayment: jest.fn(),
      getPayment: jest.fn(),
      findByReference: jest.fn(),
    };
    useCase = new GetEncryptionKeyUseCase(paymentGateway);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('returns the key used to encrypt the card', async () => {
    paymentGateway.getEncryptionKey.mockReturnValue(
      okAsync({ publicKey: 'PUBLIC KEY' }),
    );

    const result = await useCase.execute();

    expect(result._unsafeUnwrap()).toEqual({ publicKey: 'PUBLIC KEY' });
  });
});
