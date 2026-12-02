import type { ResultAsync } from 'neverthrow';
import type { DomainError } from '@modules/shared/domain/errors/domain.error';
import { IDeliveryDetail } from '../entity/delivery.entity';

export interface IDeliveryPort {
  findByTransaction(
    transactionUuid: string,
  ): ResultAsync<IDeliveryDetail, DomainError>;
}
