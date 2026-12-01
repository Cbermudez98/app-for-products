import { IUseCasePort } from '@modules/core/application/ports/user-case.port';
import { IEncryptionKey } from '@modules/payments/domain/entity/payment.entity';
import { IPaymentGatewayPort } from '@modules/payments/domain/port/payment-gateway.port';

export class GetEncryptionKeyUseCase implements IUseCasePort<
  undefined,
  IEncryptionKey
> {
  constructor(private readonly paymentGateway: IPaymentGatewayPort) {}

  execute(): Promise<IEncryptionKey> {
    return this.paymentGateway.getEncryptionKey();
  }
}
