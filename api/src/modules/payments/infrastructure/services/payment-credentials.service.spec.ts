import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { IEnv } from '@modules/core/infrastructure/config/env.schema';
import { SecretsManagerService } from '@modules/core/infrastructure/secrets-manager/secrets-manager.service';
import { PaymentCredentialsUnavailableError } from '@modules/payments/domain/errors/payment.errors';
import {
  CREDENTIALS_TTL_MS,
  PaymentCredentialsService,
} from './payment-credentials.service';

describe('PaymentCredentialsService', () => {
  const keys = {
    publicKey: 'pub_key',
    privateKey: 'prv_key',
    integritySecret: 'integrity_secret',
  };

  let getSecret: jest.Mock;
  let service: PaymentCredentialsService;

  beforeEach(() => {
    jest.useFakeTimers({ now: new Date('2026-12-03T12:00:00.000Z') });
    getSecret = jest.fn().mockResolvedValue(keys);
    const configService = { get: jest.fn().mockReturnValue('payment-secret') };
    service = new PaymentCredentialsService(
      { getSecret } as unknown as SecretsManagerService,
      configService as unknown as ConfigService<IEnv, true>,
    );
    jest.spyOn(Logger.prototype, 'error').mockImplementation();
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('reads the keys from the configured secret', async () => {
    const result = await service.get();

    expect(result._unsafeUnwrap()).toEqual(keys);
    expect(getSecret).toHaveBeenCalledWith('payment-secret');
  });

  it('reuses the keys for a while', async () => {
    await service.get();
    await service.get();

    expect(getSecret).toHaveBeenCalledTimes(1);
  });

  it('reads the keys again once they expire, so a rotation needs no deploy', async () => {
    await service.get();

    jest.advanceTimersByTime(CREDENTIALS_TTL_MS);
    await service.get();

    expect(getSecret).toHaveBeenCalledTimes(2);
  });

  it('reads the keys again when they are invalidated', async () => {
    await service.get();

    service.invalidate();
    await service.get();

    expect(getSecret).toHaveBeenCalledTimes(2);
  });

  it('fails without caching the error', async () => {
    getSecret.mockRejectedValueOnce(new Error('AccessDenied'));

    const failed = await service.get();
    const retried = await service.get();

    expect(failed._unsafeUnwrapErr()).toBeInstanceOf(
      PaymentCredentialsUnavailableError,
    );
    expect(Logger.prototype.error).toHaveBeenCalledWith(
      'Payment credentials: Error: AccessDenied',
    );
    expect(retried._unsafeUnwrap()).toEqual(keys);
  });
});
