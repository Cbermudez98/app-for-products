import { Inject, Injectable } from '@nestjs/common';
import type { ResultAsync } from 'neverthrow';
import { CONSTANTS } from '@modules/core/application/constants/constants';
import {
  IAcceptance,
  ICharge,
  IEncryptionKey,
  IPayment,
} from '@modules/payments/domain/entity/payment.entity';
import { type IPaymentClientPort } from '@modules/payments/domain/port/payment-client.port';
import { IPaymentGatewayPort } from '@modules/payments/domain/port/payment-gateway.port';
import { DomainError } from '@modules/shared/domain/errors/domain.error';
import {
  IGatewayMerchant,
  IGatewayTransaction,
} from '../interfaces/gateway.responses';

const CURRENCY = 'COP';
const SINGLE_PAYMENT = 1;

@Injectable()
export class PaymentGatewayService implements IPaymentGatewayPort {
  constructor(
    @Inject(CONSTANTS.PAYMENT_CLIENT_PORT)
    private readonly paymentClient: IPaymentClientPort,
  ) {}

  getAcceptance(): ResultAsync<IAcceptance, DomainError> {
    return this.paymentClient
      .request<IGatewayMerchant>({ path: '/merchants/info', auth: 'merchant' })
      .map(({ presigned_acceptance: terms, presigned_personal_data_auth }) => ({
        terms: { token: terms.acceptance_token, url: terms.permalink },
        personalData: {
          token: presigned_personal_data_auth.acceptance_token,
          url: presigned_personal_data_auth.permalink,
        },
      }));
  }

  getEncryptionKey(): ResultAsync<IEncryptionKey, DomainError> {
    return this.paymentClient
      .request<IEncryptionKey>({
        path: '/tokens/keys/tokenization',
        auth: 'public',
      })
      .map(({ publicKey }) => ({ publicKey }));
  }

  createPayment(charge: ICharge): ResultAsync<IPayment, DomainError> {
    const { reference, amountInCents } = charge;
    return this.paymentClient
      .sign({ reference, amountInCents, currency: CURRENCY })
      .andThen((signature) =>
        this.paymentClient.request<IGatewayTransaction>({
          path: '/transactions',
          auth: 'private',
          method: 'POST',
          body: {
            acceptance_token: charge.termsToken,
            accept_personal_auth: charge.personalDataToken,
            amount_in_cents: amountInCents,
            currency: CURRENCY,
            customer_email: charge.email,
            reference,
            signature,
            payment_method: {
              type: 'CARD',
              token: charge.cardToken,
              installments: SINGLE_PAYMENT,
            },
          },
        }),
      )
      .map((transaction) => this.toPayment(transaction));
  }

  getPayment(id: IPayment['id']): ResultAsync<IPayment, DomainError> {
    return this.paymentClient
      .request<IGatewayTransaction>({
        path: `/transactions/${encodeURIComponent(id)}`,
        auth: 'private',
      })
      .map((transaction) => this.toPayment(transaction));
  }

  findByReference(
    reference: string,
  ): ResultAsync<IPayment | null, DomainError> {
    return this.paymentClient
      .request<IGatewayTransaction[]>({
        path: `/transactions?reference=${encodeURIComponent(reference)}`,
        auth: 'private',
      })
      .map(([transaction]) =>
        transaction ? this.toPayment(transaction) : null,
      );
  }

  private toPayment(transaction: IGatewayTransaction): IPayment {
    return {
      id: transaction.id,
      reference: transaction.reference,
      status: transaction.status,
      amountInCents: transaction.amount_in_cents,
    };
  }
}
