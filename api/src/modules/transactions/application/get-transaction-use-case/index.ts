import type { ResultAsync } from 'neverthrow';
import { IUseCasePort } from '@modules/core/application/ports/user-case.port';
import { DomainError } from '@modules/shared/domain/errors/domain.error';
import { ITransaction } from '@modules/transactions/domain/entity/transaction.entity';
import { ITransactionPort } from '@modules/transactions/domain/port/transaction.port';

export class GetTransactionUseCase implements IUseCasePort<
  ITransaction['uuid'],
  ITransaction
> {
  constructor(
    private readonly transactionPort: ITransactionPort,
    private readonly syncTransaction: IUseCasePort<ITransaction, ITransaction>,
  ) {}

  execute(uuid: ITransaction['uuid']): ResultAsync<ITransaction, DomainError> {
    return this.transactionPort
      .findById(uuid)
      .andThen((transaction) => this.syncTransaction.execute(transaction));
  }
}
