import { okAsync, type ResultAsync } from 'neverthrow';
import { IUseCasePort } from '@modules/core/application/ports/user-case.port';
import { IShipmentCandidate } from '@modules/deliveries/domain/entity/delivery.entity';
import { IPayment } from '@modules/payments/domain/entity/payment.entity';
import { IPaymentGatewayPort } from '@modules/payments/domain/port/payment-gateway.port';
import { DomainError } from '@modules/shared/domain/errors/domain.error';
import { ITransaction } from '@modules/transactions/domain/entity/transaction.entity';
import { ITransactionPort } from '@modules/transactions/domain/port/transaction.port';

export const PAYMENT_TIMEOUT_MS = 5 * 60 * 1000;

export class SyncTransactionUseCase implements IUseCasePort<
  ITransaction,
  ITransaction
> {
  constructor(
    private readonly transactionPort: ITransactionPort,
    private readonly paymentGateway: IPaymentGatewayPort,
    private readonly startShipment: IUseCasePort<IShipmentCandidate, void>,
  ) {}

  execute(transaction: ITransaction): ResultAsync<ITransaction, DomainError> {
    if (transaction.status !== 'PENDING') return okAsync(transaction);

    return this.findPayment(transaction).andThen((payment) =>
      payment
        ? this.applyPayment(transaction, payment)
        : this.expireIfStale(transaction),
    );
  }

  private findPayment(
    transaction: ITransaction,
  ): ResultAsync<IPayment | null, DomainError> {
    return transaction.gatewayId
      ? this.paymentGateway.getPayment(transaction.gatewayId)
      : this.paymentGateway.findByReference(transaction.uuid);
  }

  private applyPayment(
    transaction: ITransaction,
    payment: IPayment,
  ): ResultAsync<ITransaction, DomainError> {
    const saved: ResultAsync<void, DomainError> = transaction.gatewayId
      ? okAsync(undefined)
      : this.transactionPort.setGatewayId(transaction.uuid, payment.id);

    return saved.andThen(() =>
      payment.status === 'PENDING'
        ? this.expireIfStale(transaction)
        : this.transactionPort
            .finalize(transaction.uuid, payment.status)
            .andThen((finalized) =>
              this.startShipment
                .execute({
                  transactionUuid: finalized.uuid,
                  deliveryStatus: finalized.deliveryStatus,
                })
                .map(() => finalized),
            ),
    );
  }

  private expireIfStale(
    transaction: ITransaction,
  ): ResultAsync<ITransaction, DomainError> {
    const age = Date.now() - transaction.createdAt.getTime();
    return age > PAYMENT_TIMEOUT_MS
      ? this.transactionPort.finalize(transaction.uuid, 'ERROR')
      : okAsync(transaction);
  }
}
