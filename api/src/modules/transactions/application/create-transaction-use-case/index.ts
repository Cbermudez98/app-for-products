import { errAsync, okAsync, type ResultAsync } from 'neverthrow';
import { IUseCasePort } from '@modules/core/application/ports/user-case.port';
import { IPayment } from '@modules/payments/domain/entity/payment.entity';
import {
  PaymentGatewayRefusedError,
  PaymentNotFoundError,
  PaymentRejectedError,
  PaymentResultUnknownError,
} from '@modules/payments/domain/errors/payment.errors';
import { IPaymentGatewayPort } from '@modules/payments/domain/port/payment-gateway.port';
import { DomainError } from '@modules/shared/domain/errors/domain.error';
import {
  ICreateTransaction,
  IFees,
  ITransaction,
} from '@modules/transactions/domain/entity/transaction.entity';
import { ITransactionPort } from '@modules/transactions/domain/port/transaction.port';

type ChargeOutcome =
  | { kind: 'charged'; payment: IPayment }
  | { kind: 'unknown' }
  | { kind: 'rejected' };

const REJECTIONS = [
  PaymentRejectedError,
  PaymentGatewayRefusedError,
  PaymentNotFoundError,
];

export class CreateTransactionUseCase implements IUseCasePort<
  ICreateTransaction,
  ITransaction
> {
  constructor(
    private readonly transactionPort: ITransactionPort,
    private readonly paymentGateway: IPaymentGatewayPort,
    private readonly fees: IFees,
  ) {}

  execute(data: ICreateTransaction): ResultAsync<ITransaction, DomainError> {
    return this.transactionPort
      .create({
        uuid: data.uuid,
        productUuid: data.productUuid,
        customer: data.customer,
        delivery: data.delivery,
        ...this.fees,
      })
      .andThen(({ transaction, isNew }) =>
        isNew ? this.charge(transaction, data) : okAsync(transaction),
      );
  }

  private charge(
    transaction: ITransaction,
    data: ICreateTransaction,
  ): ResultAsync<ITransaction, DomainError> {
    return this.paymentGateway
      .createPayment({
        reference: transaction.uuid,
        amountInCents: transaction.totalInCents,
        cardToken: data.cardToken,
        email: data.customer.email,
        termsToken: data.termsToken,
        personalDataToken: data.personalDataToken,
      })
      .map((payment): ChargeOutcome => ({ kind: 'charged', payment }))
      .orElse((error) => this.toOutcome(error))
      .andThen((outcome) => this.apply(transaction, outcome));
  }

  private toOutcome(
    error: DomainError,
  ): ResultAsync<ChargeOutcome, DomainError> {
    if (error instanceof PaymentResultUnknownError) {
      return okAsync({ kind: 'unknown' });
    }
    if (REJECTIONS.some((rejection) => error instanceof rejection)) {
      return okAsync({ kind: 'rejected' });
    }
    return errAsync(error);
  }

  private apply(
    transaction: ITransaction,
    outcome: ChargeOutcome,
  ): ResultAsync<ITransaction, DomainError> {
    switch (outcome.kind) {
      case 'unknown':
        return okAsync(transaction);
      case 'rejected':
        return this.transactionPort.finalize(transaction.uuid, 'ERROR');
      case 'charged':
        return this.registerPayment(transaction, outcome.payment);
    }
  }

  private registerPayment(
    transaction: ITransaction,
    payment: IPayment,
  ): ResultAsync<ITransaction, DomainError> {
    return this.transactionPort
      .setGatewayId(transaction.uuid, payment.id)
      .andThen(() =>
        payment.status === 'PENDING'
          ? okAsync({ ...transaction, gatewayId: payment.id })
          : this.transactionPort.finalize(transaction.uuid, payment.status),
      );
  }
}
