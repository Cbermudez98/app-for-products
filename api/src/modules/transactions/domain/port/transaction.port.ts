import type { ResultAsync } from 'neverthrow';
import type { DomainError } from '@modules/shared/domain/errors/domain.error';
import {
  FinalStatus,
  ICreatedTransaction,
  INewTransaction,
  ITransaction,
} from '../entity/transaction.entity';

export interface ITransactionPort {
  /** Crea la transacción PENDING. Si el uuid ya existe, devuelve la existente. */
  create(data: INewTransaction): ResultAsync<ICreatedTransaction, DomainError>;
  findById(uuid: ITransaction['uuid']): ResultAsync<ITransaction, DomainError>;
  findPending(): ResultAsync<ITransaction[], DomainError>;
  setGatewayId(
    uuid: ITransaction['uuid'],
    gatewayId: string,
  ): ResultAsync<void, DomainError>;
  /** Aplica el resultado, la entrega y el stock una única vez. */
  finalize(
    uuid: ITransaction['uuid'],
    status: FinalStatus,
  ): ResultAsync<ITransaction, DomainError>;
}
