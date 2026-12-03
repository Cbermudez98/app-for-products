import type { ResultAsync } from 'neverthrow';
import type { DomainError } from '@modules/shared/domain/errors/domain.error';
import {
  FinalStatus,
  ICreatedTransaction,
  INewTransaction,
  ITransaction,
} from '../entity/transaction.entity';

export interface ITransactionPort {
  create(data: INewTransaction): ResultAsync<ICreatedTransaction, DomainError>;
  findById(uuid: ITransaction['uuid']): ResultAsync<ITransaction, DomainError>;
  findPending(): ResultAsync<ITransaction[], DomainError>;
  setGatewayId(
    uuid: ITransaction['uuid'],
    gatewayId: string,
  ): ResultAsync<void, DomainError>;
  finalize(
    uuid: ITransaction['uuid'],
    status: FinalStatus,
  ): ResultAsync<ITransaction, DomainError>;
}
