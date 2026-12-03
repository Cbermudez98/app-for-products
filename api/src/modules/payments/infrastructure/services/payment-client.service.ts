import { createHash } from 'node:crypto';
import { Inject, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { ResultAsync } from 'neverthrow';
import { CONSTANTS } from '@modules/core/application/constants/constants';
import { IEnv } from '@modules/core/infrastructure/config/env.schema';
import {
  IPaymentRequest,
  ISignature,
  PaymentAuth,
} from '@modules/payments/domain/entity/payment-client.entity';
import {
  PaymentGatewayRefusedError,
  PaymentNotFoundError,
  PaymentRejectedError,
  PaymentResultUnknownError,
} from '@modules/payments/domain/errors/payment.errors';
import { IPaymentClientPort } from '@modules/payments/domain/port/payment-client.port';
import { DomainError } from '@modules/shared/domain/errors/domain.error';
import { HttpError } from '@modules/shared/domain/errors/http.error';
import { type IHttpPort } from '@modules/shared/domain/port/http.port';
import { IPaymentCredentials } from '../interfaces/payment-credentials';
import { PaymentCredentialsService } from './payment-credentials.service';

@Injectable()
export class PaymentClientService implements IPaymentClientPort {
  private readonly logger = new Logger(PaymentClientService.name);

  constructor(
    @Inject(CONSTANTS.HTTP_PORT)
    private readonly http: IHttpPort,
    private readonly configService: ConfigService<IEnv, true>,
    private readonly credentials: PaymentCredentialsService,
  ) {}

  request<T>({
    path,
    auth,
    method,
    body,
  }: IPaymentRequest): ResultAsync<T, DomainError> {
    const apiUrl = this.configService.get('PAYMENT_API_URL', { infer: true });
    return this.credentials.get().andThen((credentials) =>
      this.http
        .request<{ data: T }>({
          url: `${apiUrl}${path}`,
          method,
          headers: this.authHeaders(auth, credentials),
          body,
        })
        .map((response) => response.data)
        .mapErr((error) => {
          this.logger.error(
            `${path}: ${error.status ?? error.message} ${error.body}`,
          );
          if (error.status === 401) this.credentials.invalidate();
          return this.toDomainError(error);
        }),
    );
  }

  sign({
    reference,
    amountInCents,
    currency,
  }: ISignature): ResultAsync<string, DomainError> {
    return this.credentials
      .get()
      .map(({ integritySecret }) =>
        createHash('sha256')
          .update(`${reference}${amountInCents}${currency}${integritySecret}`)
          .digest('hex'),
      );
  }

  private authHeaders(
    auth: PaymentAuth,
    { publicKey, privateKey }: IPaymentCredentials,
  ): Record<string, string> {
    switch (auth) {
      case 'merchant':
        return { 'x-merchant-public-key': publicKey };
      case 'public':
        return { Authorization: `Bearer ${publicKey}` };
      case 'private':
        return { Authorization: `Bearer ${privateKey}` };
    }
  }

  private toDomainError({ status }: HttpError): DomainError {
    if (status === null || status >= 500) {
      return new PaymentResultUnknownError();
    }
    if (status === 404) return new PaymentNotFoundError();
    if (status === 400 || status === 422) return new PaymentRejectedError();
    return new PaymentGatewayRefusedError();
  }
}
