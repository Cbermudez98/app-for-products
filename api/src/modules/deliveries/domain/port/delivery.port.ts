import type { ResultAsync } from 'neverthrow';
import type { DomainError } from '@modules/shared/domain/errors/domain.error';
import {
  ICarrier,
  IDeliveryDetail,
  IShipmentStep,
} from '../entity/delivery.entity';

export interface IDeliveryPort {
  findByTransaction(
    transactionUuid: string,
  ): ResultAsync<IDeliveryDetail, DomainError>;
  advance(
    step: IShipmentStep,
    carrier: ICarrier | null,
  ): ResultAsync<boolean, DomainError>;
  failStalled(updatedBefore: Date): ResultAsync<number, DomainError>;
}
