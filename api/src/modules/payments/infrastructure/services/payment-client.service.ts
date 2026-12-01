import { createHash } from 'node:crypto';
import { Inject, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CONSTANTS } from '@modules/core/application/constants/constants';
import { IEnv } from '@modules/core/infrastructure/config/env.schema';
import {
  IPaymentRequest,
  ISignature,
  PaymentAuth,
} from '@modules/payments/domain/entity/payment-client.entity';
import { IPaymentClientPort } from '@modules/payments/domain/port/payment-client.port';
import {
  PaymentGatewayRefusedError,
  PaymentNotFoundError,
  PaymentRejectedError,
  PaymentResultUnknownError,
} from '@modules/payments/domain/errors/payment.errors';
import { DomainError } from '@modules/shared/domain/errors/domain.error';
import { HttpError } from '@modules/shared/domain/errors/http.error';
import { type IHttpPort } from '@modules/shared/domain/port/http.port';

type PaymentEnvKey =
  | 'PAYMENT_API_URL'
  | 'PAYMENT_PUBLIC_KEY'
  | 'PAYMENT_PRIVATE_KEY'
  | 'PAYMENT_INTEGRITY_SECRET';

@Injectable()
export class PaymentClientService implements IPaymentClientPort {
  private readonly logger = new Logger(PaymentClientService.name);

  constructor(
    @Inject(CONSTANTS.HTTP_PORT)
    private readonly http: IHttpPort,
    private readonly configService: ConfigService<IEnv, true>,
  ) {}

  async request<T>({ path, auth, method, body }: IPaymentRequest): Promise<T> {
    try {
      const { data } = await this.http.request<{ data: T }>({
        url: `${this.env('PAYMENT_API_URL')}${path}`,
        method,
        headers: this.authHeaders(auth),
        body,
      });
      return data;
    } catch (error) {
      if (!(error instanceof HttpError)) throw error;
      this.logger.error(
        `${path}: ${error.status ?? error.message} ${error.body}`,
      );
      throw this.toDomainError(error);
    }
  }

  sign({ reference, amountInCents, currency }: ISignature): string {
    const secret = this.env('PAYMENT_INTEGRITY_SECRET');
    return createHash('sha256')
      .update(`${reference}${amountInCents}${currency}${secret}`)
      .digest('hex');
  }

  private authHeaders(auth: PaymentAuth): Record<string, string> {
    switch (auth) {
      case 'merchant':
        return { 'x-merchant-public-key': this.env('PAYMENT_PUBLIC_KEY') };
      case 'public':
        return { Authorization: `Bearer ${this.env('PAYMENT_PUBLIC_KEY')}` };
      case 'private':
        return { Authorization: `Bearer ${this.env('PAYMENT_PRIVATE_KEY')}` };
    }
  }

  private toDomainError({ status }: HttpError): DomainError {
    // Sin respuesta o con un 5xx no se sabe si el cobro alcanzó a crearse
    if (status === null || status >= 500) {
      return new PaymentResultUnknownError();
    }
    if (status === 404) return new PaymentNotFoundError();
    if (status === 400 || status === 422) return new PaymentRejectedError();
    return new PaymentGatewayRefusedError();
  }

  private env(key: PaymentEnvKey): string {
    return this.configService.get(key, { infer: true });
  }
}
