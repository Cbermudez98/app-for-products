import type { ResultAsync } from 'neverthrow';
import { IUseCasePort } from '@modules/core/application/ports/user-case.port';
import { IDeliveryDetail } from '@modules/deliveries/domain/entity/delivery.entity';
import { IDeliveryPort } from '@modules/deliveries/domain/port/delivery.port';
import type { DomainError } from '@modules/shared/domain/errors/domain.error';

export class GetDeliveryUseCase implements IUseCasePort<
  string,
  IDeliveryDetail
> {
  constructor(private readonly deliveryPort: IDeliveryPort) {}

  execute(transactionUuid: string): ResultAsync<IDeliveryDetail, DomainError> {
    return this.deliveryPort.findByTransaction(transactionUuid);
  }
}
