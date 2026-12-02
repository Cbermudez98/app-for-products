import { okAsync } from 'neverthrow';
import { IUseCasePort } from '@modules/core/application/ports/user-case.port';
import {
  IAcceptance,
  IEncryptionKey,
} from '@modules/payments/domain/entity/payment.entity';
import { PaymentController } from './payment.controller';

describe('PaymentController', () => {
  let getAcceptance: jest.Mocked<IUseCasePort<null, IAcceptance>>;
  let getEncryptionKey: jest.Mocked<IUseCasePort<null, IEncryptionKey>>;
  let controller: PaymentController;

  beforeEach(() => {
    getAcceptance = { execute: jest.fn() };
    getEncryptionKey = { execute: jest.fn() };
    controller = new PaymentController(getAcceptance, getEncryptionKey);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('returns the contracts to accept', async () => {
    const acceptance = {
      terms: { token: 'terms', url: 'https://terms.test' },
      personalData: { token: 'data', url: 'https://data.test' },
    };
    getAcceptance.execute.mockReturnValue(okAsync(acceptance));

    const result = await controller.getAcceptance();

    expect(result._unsafeUnwrap()).toEqual(acceptance);
  });

  it('returns the encryption key', async () => {
    getEncryptionKey.execute.mockReturnValue(okAsync({ publicKey: 'KEY' }));

    const result = await controller.getEncryptionKey();

    expect(result._unsafeUnwrap()).toEqual({ publicKey: 'KEY' });
  });
});
