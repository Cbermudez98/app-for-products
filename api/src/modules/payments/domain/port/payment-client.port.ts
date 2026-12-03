import type { ResultAsync } from 'neverthrow';
import type { DomainError } from '@modules/shared/domain/errors/domain.error';
import { IPaymentRequest, ISignature } from '../entity/payment-client.entity';

export interface IPaymentClientPort {
  request<T>(request: IPaymentRequest): ResultAsync<T, DomainError>;
  sign(data: ISignature): ResultAsync<string, DomainError>;
}
