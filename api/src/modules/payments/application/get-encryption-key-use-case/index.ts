import type { ResultAsync } from 'neverthrow';
import { IUseCasePort } from '@modules/core/application/ports/user-case.port';
import { IEncryptionKey } from '@modules/payments/domain/entity/payment.entity';
import { IPaymentGatewayPort } from '@modules/payments/domain/port/payment-gateway.port';
import type { DomainError } from '@modules/shared/domain/errors/domain.error';

export class GetEncryptionKeyUseCase implements IUseCasePort<
  undefined,
  IEncryptionKey
> {
  constructor(private readonly paymentGateway: IPaymentGatewayPort) {}

  execute(): ResultAsync<IEncryptionKey, DomainError> {
    return this.paymentGateway.getEncryptionKey();
  }
}
