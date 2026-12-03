import { okAsync, type ResultAsync } from 'neverthrow';
import { IUseCasePort } from '@modules/core/application/ports/user-case.port';
import {
  IShipmentStep,
  NEXT_SHIPMENT_STATUS,
} from '@modules/deliveries/domain/entity/delivery.entity';
import { ICarrierPort } from '@modules/deliveries/domain/port/carrier.port';
import { IDeliveryPort } from '@modules/deliveries/domain/port/delivery.port';
import { IShipmentQueuePort } from '@modules/deliveries/domain/port/shipment-queue.port';
import type { DomainError } from '@modules/shared/domain/errors/domain.error';

export class AdvanceShipmentUseCase implements IUseCasePort<
  IShipmentStep,
  void
> {
  constructor(
    private readonly deliveryPort: IDeliveryPort,
    private readonly carrierPort: ICarrierPort,
    private readonly shipmentQueue: IShipmentQueuePort,
  ) {}

  execute(step: IShipmentStep): ResultAsync<void, DomainError> {
    const carrier = step.to === 'PICKED_UP' ? this.carrierPort.assign() : null;

    return this.deliveryPort.advance(step, carrier).andThen((advanced) => {
      const next = NEXT_SHIPMENT_STATUS[step.to];
      if (!advanced || !next) return okAsync(undefined);

      return this.shipmentQueue.enqueue({
        transactionUuid: step.transactionUuid,
        from: step.to,
        to: next,
      });
    });
  }
}
