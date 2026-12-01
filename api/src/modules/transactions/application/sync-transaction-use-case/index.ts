import { IUseCasePort } from '@modules/core/application/ports/user-case.port';
import { IPaymentGatewayPort } from '@modules/payments/domain/port/payment-gateway.port';
import { ITransaction } from '@modules/transactions/domain/entity/transaction.entity';
import { ITransactionPort } from '@modules/transactions/domain/port/transaction.port';

// Si la pasarela no conoce la referencia pasado este tiempo, no hubo cobro
const NOT_FOUND_LIMIT_MS = 10 * 60 * 1000;

export class SyncTransactionUseCase implements IUseCasePort<
  ITransaction,
  ITransaction
> {
  constructor(
    private readonly transactionPort: ITransactionPort,
    private readonly paymentGateway: IPaymentGatewayPort,
  ) {}

  async execute(transaction: ITransaction): Promise<ITransaction> {
    if (transaction.status !== 'PENDING') return transaction;

    const payment = transaction.gatewayId
      ? await this.paymentGateway.getPayment(transaction.gatewayId)
      : await this.paymentGateway.findByReference(transaction.uuid);

    if (!payment) {
      const age = Date.now() - transaction.createdAt.getTime();
      return age > NOT_FOUND_LIMIT_MS
        ? this.transactionPort.finalize(transaction.uuid, 'ERROR')
        : transaction;
    }

    if (!transaction.gatewayId) {
      await this.transactionPort.setGatewayId(transaction.uuid, payment.id);
    }
    return payment.status === 'PENDING'
      ? transaction
      : this.transactionPort.finalize(transaction.uuid, payment.status);
  }
}
