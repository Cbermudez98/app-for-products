import { Inject, Injectable, Logger } from '@nestjs/common';
import { CONSTANTS } from '@modules/core/application/constants/constants';
import { type IUseCasePort } from '@modules/core/application/ports/user-case.port';
import { type ITransaction } from '@modules/transactions/domain/entity/transaction.entity';
import { type ITransactionPort } from '@modules/transactions/domain/port/transaction.port';

@Injectable()
export class TransactionSyncService {
  private readonly logger = new Logger(TransactionSyncService.name);

  constructor(
    @Inject(CONSTANTS.TRANSACTION_PORT)
    private readonly transactionPort: ITransactionPort,
    @Inject(CONSTANTS.SYNC_TRANSACTION_USE_CASE)
    private readonly syncTransaction: IUseCasePort<ITransaction, ITransaction>,
  ) {}

  async run(): Promise<void> {
    const pending = await this.transactionPort.findPending();
    if (pending.isErr()) {
      this.logger.error(pending.error.message, pending.error.cause);
      return;
    }
    for (const transaction of pending.value) {
      const result = await this.syncTransaction.execute(transaction);
      if (result.isErr()) {
        this.logger.warn(`${transaction.uuid}: ${result.error.message}`);
      }
    }
  }
}
