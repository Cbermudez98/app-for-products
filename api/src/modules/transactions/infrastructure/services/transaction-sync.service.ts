import {
  Inject,
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { CONSTANTS } from '@modules/core/application/constants/constants';
import { type IUseCasePort } from '@modules/core/application/ports/user-case.port';
import { type ITransaction } from '@modules/transactions/domain/entity/transaction.entity';
import { type ITransactionPort } from '@modules/transactions/domain/port/transaction.port';

const INTERVAL_MS = 30_000;

@Injectable()
export class TransactionSyncService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(TransactionSyncService.name);
  private timer?: NodeJS.Timeout;
  private isRunning = false;

  constructor(
    @Inject(CONSTANTS.TRANSACTION_PORT)
    private readonly transactionPort: ITransactionPort,
    @Inject(CONSTANTS.SYNC_TRANSACTION_USE_CASE)
    private readonly syncTransaction: IUseCasePort<ITransaction, ITransaction>,
  ) {}

  onModuleInit(): void {
    this.timer = setInterval(() => void this.run(), INTERVAL_MS);
    this.timer.unref();
  }

  onModuleDestroy(): void {
    clearInterval(this.timer);
  }

  private async run(): Promise<void> {
    if (this.isRunning) return;
    this.isRunning = true;
    try {
      const pending = await this.transactionPort.findPending();
      if (pending.isErr()) {
        this.logger.error(pending.error.message, pending.error.cause);
        return;
      }
      for (const transaction of pending.value) {
        await this.sync(transaction);
      }
    } finally {
      this.isRunning = false;
    }
  }

  private async sync(transaction: ITransaction): Promise<void> {
    const result = await this.syncTransaction.execute(transaction);
    if (result.isErr()) {
      this.logger.warn(`${transaction.uuid}: ${result.error.message}`);
    }
  }
}
