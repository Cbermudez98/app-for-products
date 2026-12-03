import type { ResultAsync } from 'neverthrow';
import type { DomainError } from '@modules/shared/domain/errors/domain.error';
import { IShipmentStep } from '../entity/delivery.entity';

export interface IShipmentQueuePort {
  enqueue(step: IShipmentStep): ResultAsync<void, DomainError>;
}
