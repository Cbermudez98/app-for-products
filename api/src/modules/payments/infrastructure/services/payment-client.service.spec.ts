import { createHash } from 'node:crypto';
import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { errAsync, okAsync } from 'neverthrow';
import { IEnv } from '@modules/core/infrastructure/config/env.schema';
import {
  PaymentCredentialsUnavailableError,
  PaymentGatewayRefusedError,
  PaymentNotFoundError,
  PaymentRejectedError,
  PaymentResultUnknownError,
} from '@modules/payments/domain/errors/payment.errors';
import { HttpError } from '@modules/shared/domain/errors/http.error';
import { IHttpPort } from '@modules/shared/domain/port/http.port';
import { PaymentClientService } from './payment-client.service';
import { PaymentCredentialsService } from './payment-credentials.service';

describe('PaymentClientService', () => {
  const env: Record<string, string> = {
    PAYMENT_API_URL: 'https://payments.test/v1',
  };
  const keys = {
    publicKey: 'pub_key',
    privateKey: 'prv_key',
    integritySecret: 'integrity_secret',
  };

  let http: jest.Mocked<IHttpPort>;
  let credentials: { get: jest.Mock; invalidate: jest.Mock };
  let service: PaymentClientService;

  const failWith = async (status: number | null) => {
    http.request.mockReturnValue(
      errAsync(new HttpError('failed', status, 'body')),
    );
    const result = await service.request({ path: '/x', auth: 'private' });
    return result._unsafeUnwrapErr();
  };

  beforeEach(() => {
    http = { request: jest.fn() };
    const configService = { get: jest.fn((key: string) => env[key]) };
    credentials = {
      get: jest.fn(() => okAsync(keys)),
      invalidate: jest.fn(),
    };
    service = new PaymentClientService(
      http,
      configService as unknown as ConfigService<IEnv, true>,
      credentials as unknown as PaymentCredentialsService,
    );
    jest.spyOn(Logger.prototype, 'error').mockImplementation();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('returns the data of the gateway response', async () => {
    http.request.mockReturnValue(okAsync({ data: { id: 'tx-1' } }));

    const result = await service.request<{ id: string }>({
      path: '/transactions',
      auth: 'private',
      method: 'POST',
      body: { amount: 1 },
    });

    expect(result._unsafeUnwrap()).toEqual({ id: 'tx-1' });
    expect(http.request).toHaveBeenCalledWith({
      url: 'https://payments.test/v1/transactions',
      method: 'POST',
      headers: { Authorization: 'Bearer prv_key' },
      body: { amount: 1 },
    });
  });

  it('authenticates with the public key', async () => {
    http.request.mockReturnValue(okAsync({ data: {} }));

    await service.request({ path: '/tokens', auth: 'public' });

    expect(http.request).toHaveBeenCalledWith(
      expect.objectContaining({ headers: { Authorization: 'Bearer pub_key' } }),
    );
  });

  it('identifies the merchant with its public key header', async () => {
    http.request.mockReturnValue(okAsync({ data: {} }));

    await service.request({ path: '/merchants/info', auth: 'merchant' });

    expect(http.request).toHaveBeenCalledWith(
      expect.objectContaining({
        headers: { 'x-merchant-public-key': 'pub_key' },
      }),
    );
  });

  it('treats a missing response as an unknown result', async () => {
    expect(await failWith(null)).toBeInstanceOf(PaymentResultUnknownError);
  });

  it('treats a server error as an unknown result', async () => {
    expect(await failWith(503)).toBeInstanceOf(PaymentResultUnknownError);
  });

  it('treats a 404 as a payment that does not exist', async () => {
    expect(await failWith(404)).toBeInstanceOf(PaymentNotFoundError);
  });

  it('treats invalid data as a rejected payment', async () => {
    expect(await failWith(422)).toBeInstanceOf(PaymentRejectedError);
    expect(await failWith(400)).toBeInstanceOf(PaymentRejectedError);
  });

  it('treats other client errors as a refused request', async () => {
    expect(await failWith(403)).toBeInstanceOf(PaymentGatewayRefusedError);
    expect(credentials.invalidate).not.toHaveBeenCalled();
  });

  it('reads the keys again after the gateway refuses them', async () => {
    expect(await failWith(401)).toBeInstanceOf(PaymentGatewayRefusedError);
    expect(credentials.invalidate).toHaveBeenCalled();
  });

  it('does not call the gateway without its keys', async () => {
    credentials.get.mockReturnValue(
      errAsync(new PaymentCredentialsUnavailableError()),
    );

    const result = await service.request({ path: '/x', auth: 'private' });

    expect(result._unsafeUnwrapErr()).toBeInstanceOf(
      PaymentCredentialsUnavailableError,
    );
    expect(http.request).not.toHaveBeenCalled();
  });

  it('logs the failed request', async () => {
    await failWith(422);

    expect(Logger.prototype.error).toHaveBeenCalledWith('/x: 422 body');
  });

  it('signs the payment with the integrity secret', async () => {
    const expected = createHash('sha256')
      .update('ref-130000COPintegrity_secret')
      .digest('hex');

    const signature = await service.sign({
      reference: 'ref-1',
      amountInCents: 30000,
      currency: 'COP',
    });

    expect(signature._unsafeUnwrap()).toBe(expected);
  });
});
