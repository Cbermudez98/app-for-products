import { IUseCasePort } from '@modules/core/application/ports/user-case.port';
import { IAcceptance } from '@modules/payments/domain/entity/payment.entity';
import { IPaymentGatewayPort } from '@modules/payments/domain/port/payment-gateway.port';

export class GetAcceptanceUseCase implements IUseCasePort<
  undefined,
  IAcceptance
> {
  constructor(private readonly paymentGateway: IPaymentGatewayPort) {}

  execute(): Promise<IAcceptance> {
    return this.paymentGateway.getAcceptance();
  }
}
