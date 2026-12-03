import { okAsync, type ResultAsync } from 'neverthrow';
import { IUseCasePort } from '@modules/core/application/ports/user-case.port';
import { IShipmentCandidate } from '@modules/deliveries/domain/entity/delivery.entity';
import { IShipmentQueuePort } from '@modules/deliveries/domain/port/shipment-queue.port';
import type { DomainError } from '@modules/shared/domain/errors/domain.error';

export class StartShipmentUseCase implements IUseCasePort<
  IShipmentCandidate,
  void
> {
  constructor(private readonly shipmentQueue: IShipmentQueuePort) {}

  execute(candidate: IShipmentCandidate): ResultAsync<void, DomainError> {
    if (candidate.deliveryStatus !== 'ASSIGNED') return okAsync(undefined);

    return this.shipmentQueue
      .enqueue({
        transactionUuid: candidate.transactionUuid,
        from: 'ASSIGNED',
        to: 'PICKED_UP',
      })
      .orElse(() => okAsync(undefined));
  }
}
