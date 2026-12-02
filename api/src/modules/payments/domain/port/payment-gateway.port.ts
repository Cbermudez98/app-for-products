import type { ResultAsync } from 'neverthrow';
import type { DomainError } from '@modules/shared/domain/errors/domain.error';
import {
  IAcceptance,
  ICharge,
  IEncryptionKey,
  IPayment,
} from '../entity/payment.entity';

export interface IPaymentGatewayPort {
  getAcceptance(): ResultAsync<IAcceptance, DomainError>;
  getEncryptionKey(): ResultAsync<IEncryptionKey, DomainError>;
  createPayment(charge: ICharge): ResultAsync<IPayment, DomainError>;
  getPayment(id: IPayment['id']): ResultAsync<IPayment, DomainError>;
  findByReference(reference: string): ResultAsync<IPayment | null, DomainError>;
}
