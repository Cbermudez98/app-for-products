import { IUseCasePort } from '@modules/core/application/ports/user-case.port';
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

  async execute(uuid: ITransaction['uuid']): Promise<ITransaction> {
    const transaction = await this.transactionPort.findById(uuid);
    return this.syncTransaction.execute(transaction);
  }
}
