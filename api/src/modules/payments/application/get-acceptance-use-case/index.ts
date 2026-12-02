import type { ResultAsync } from 'neverthrow';
import { IUseCasePort } from '@modules/core/application/ports/user-case.port';
import { IAcceptance } from '@modules/payments/domain/entity/payment.entity';
import { IPaymentGatewayPort } from '@modules/payments/domain/port/payment-gateway.port';
import type { DomainError } from '@modules/shared/domain/errors/domain.error';

export class GetAcceptanceUseCase implements IUseCasePort<
  undefined,
  IAcceptance
> {
  constructor(private readonly paymentGateway: IPaymentGatewayPort) {}

  execute(): ResultAsync<IAcceptance, DomainError> {
    return this.paymentGateway.getAcceptance();
  }
}
