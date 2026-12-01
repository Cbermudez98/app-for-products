import { Inject, Injectable } from '@nestjs/common';
import { CONSTANTS } from '@modules/core/application/constants/constants';
import {
  IAcceptance,
  ICharge,
  IEncryptionKey,
  IPayment,
} from '@modules/payments/domain/entity/payment.entity';
import { IPaymentGatewayPort } from '@modules/payments/domain/port/payment-gateway.port';
import { type IPaymentClientPort } from '@modules/payments/domain/port/payment-client.port';
import {
  IGatewayMerchant,
  IGatewayTransaction,
} from '../interfaces/gateway.responses';

const CURRENCY = 'COP';
// Siempre se cobra en una sola cuota
const SINGLE_PAYMENT = 1;

@Injectable()
export class PaymentGatewayService implements IPaymentGatewayPort {
  constructor(
    @Inject(CONSTANTS.PAYMENT_CLIENT_PORT)
    private readonly paymentClient: IPaymentClientPort,
  ) {}

  async getAcceptance(): Promise<IAcceptance> {
    const merchant = await this.paymentClient.request<IGatewayMerchant>({
      path: '/merchants/info',
      auth: 'merchant',
    });
    const terms = merchant.presigned_acceptance;
    const personalData = merchant.presigned_personal_data_auth;

    return {
      terms: { token: terms.acceptance_token, url: terms.permalink },
      personalData: {
        token: personalData.acceptance_token,
        url: personalData.permalink,
      },
    };
  }

  async getEncryptionKey(): Promise<IEncryptionKey> {
    const { publicKey } = await this.paymentClient.request<IEncryptionKey>({
      path: '/tokens/keys/tokenization',
      auth: 'public',
    });
    return { publicKey };
  }

  async createPayment(charge: ICharge): Promise<IPayment> {
    const { reference, amountInCents } = charge;
    const transaction = await this.paymentClient.request<IGatewayTransaction>({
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
        signature: this.paymentClient.sign({
          reference,
          amountInCents,
          currency: CURRENCY,
        }),
        payment_method: {
          type: 'CARD',
          token: charge.cardToken,
          installments: SINGLE_PAYMENT,
        },
      },
    });
    return this.toPayment(transaction);
  }

  async getPayment(id: IPayment['id']): Promise<IPayment> {
    const transaction = await this.paymentClient.request<IGatewayTransaction>({
      path: `/transactions/${encodeURIComponent(id)}`,
      auth: 'private',
    });
    return this.toPayment(transaction);
  }

  async findByReference(reference: string): Promise<IPayment | null> {
    const [transaction] = await this.paymentClient.request<
      IGatewayTransaction[]
    >({
      path: `/transactions?reference=${encodeURIComponent(reference)}`,
      auth: 'private',
    });
    return transaction ? this.toPayment(transaction) : null;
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
