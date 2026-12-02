import type { ResultAsync } from 'neverthrow';
import type { DomainError } from '@modules/shared/domain/errors/domain.error';
import { ICustomer } from '../entity/customer.entity';

export interface ICustomerPort {
  findByTransaction(
    transactionUuid: string,
  ): ResultAsync<ICustomer, DomainError>;
}
