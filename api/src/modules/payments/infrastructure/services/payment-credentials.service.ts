import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ResultAsync } from 'neverthrow';
import { IEnv } from '@modules/core/infrastructure/config/env.schema';
import { SecretsManagerService } from '@modules/core/infrastructure/secrets-manager/secrets-manager.service';
import { PaymentCredentialsUnavailableError } from '@modules/payments/domain/errors/payment.errors';
import { IPaymentCredentials } from '../interfaces/payment-credentials';

export const CREDENTIALS_TTL_MS = 5 * 60 * 1000;

interface ICachedCredentials {
  credentials: Promise<IPaymentCredentials>;
  expiresAt: number;
}

@Injectable()
export class PaymentCredentialsService {
  private readonly logger = new Logger(PaymentCredentialsService.name);
  private cached: ICachedCredentials | null = null;

  constructor(
    private readonly secretsManager: SecretsManagerService,
    private readonly configService: ConfigService<IEnv, true>,
  ) {}

  get(): ResultAsync<IPaymentCredentials, PaymentCredentialsUnavailableError> {
    return ResultAsync.fromPromise(this.load(), (error) => {
      this.logger.error(`Payment credentials: ${String(error)}`);
      return new PaymentCredentialsUnavailableError();
    });
  }

  invalidate(): void {
    this.cached = null;
  }

  private load(): Promise<IPaymentCredentials> {
    const now = Date.now();
    if (this.cached && this.cached.expiresAt > now) {
      return this.cached.credentials;
    }
    const credentials = this.secretsManager.getSecret<IPaymentCredentials>(
      this.configService.get('PAYMENT_SECRET_NAME', { infer: true }),
    );
    const cached = { credentials, expiresAt: now + CREDENTIALS_TTL_MS };
    this.cached = cached;
    credentials.catch(() => {
      if (this.cached === cached) this.invalidate();
    });
    return credentials;
  }
}
