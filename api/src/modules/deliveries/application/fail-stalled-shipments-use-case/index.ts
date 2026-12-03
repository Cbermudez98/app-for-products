import type { ResultAsync } from 'neverthrow';
import { IUseCasePort } from '@modules/core/application/ports/user-case.port';
import { IDeliveryPort } from '@modules/deliveries/domain/port/delivery.port';
import type { DomainError } from '@modules/shared/domain/errors/domain.error';

export const STALLED_AFTER_MS = 5 * 60 * 1000;

export class FailStalledShipmentsUseCase implements IUseCasePort<void, number> {
  constructor(private readonly deliveryPort: IDeliveryPort) {}

  execute(): ResultAsync<number, DomainError> {
    return this.deliveryPort.failStalled(
      new Date(Date.now() - STALLED_AFTER_MS),
    );
  }
}
