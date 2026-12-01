import { IUseCasePort } from '@modules/core/application/ports/user-case.port';
import { IPayment } from '@modules/payments/domain/entity/payment.entity';
import { PaymentResultUnknownError } from '@modules/payments/domain/errors/payment.errors';
import { IPaymentGatewayPort } from '@modules/payments/domain/port/payment-gateway.port';
import { DomainError } from '@modules/shared/domain/errors/domain.error';
import {
  ICreateTransaction,
  IFees,
  ITransaction,
} from '@modules/transactions/domain/entity/transaction.entity';
import { ITransactionPort } from '@modules/transactions/domain/port/transaction.port';

export class CreateTransactionUseCase implements IUseCasePort<
  ICreateTransaction,
  ITransaction
> {
  constructor(
    private readonly transactionPort: ITransactionPort,
    private readonly paymentGateway: IPaymentGatewayPort,
    private readonly fees: IFees,
  ) {}

  async execute(data: ICreateTransaction): Promise<ITransaction> {
    const { transaction, isNew } = await this.transactionPort.create({
      uuid: data.uuid,
      productUuid: data.productUuid,
      customer: data.customer,
      delivery: data.delivery,
      ...this.fees,
    });
    // Reintento del mismo pago: no se vuelve a cobrar
    if (!isNew) return transaction;

    let payment: IPayment;
    try {
      payment = await this.paymentGateway.createPayment({
        reference: transaction.uuid,
        amountInCents: transaction.totalInCents,
        cardToken: data.cardToken,
        email: data.customer.email,
        termsToken: data.termsToken,
        personalDataToken: data.personalDataToken,
      });
    } catch (error) {
      // No se sabe si hubo cobro: queda PENDING y se resuelve por referencia
      if (error instanceof PaymentResultUnknownError) return transaction;
      // Error inesperado: también queda PENDING, pudo haber cobro
      if (!(error instanceof DomainError)) throw error;
      return this.transactionPort.finalize(transaction.uuid, 'ERROR');
    }

    await this.transactionPort.setGatewayId(transaction.uuid, payment.id);
    return payment.status === 'PENDING'
      ? { ...transaction, gatewayId: payment.id }
      : this.transactionPort.finalize(transaction.uuid, payment.status);
  }
}
