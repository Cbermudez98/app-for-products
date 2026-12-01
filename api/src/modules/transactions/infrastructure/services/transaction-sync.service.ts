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

// Cierra las transacciones pendientes aunque el cliente cierre la página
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
      for (const transaction of await this.transactionPort.findPending()) {
        await this.sync(transaction);
      }
    } catch (error) {
      this.logger.error(String(error));
    } finally {
      this.isRunning = false;
    }
  }

  private async sync(transaction: ITransaction): Promise<void> {
    try {
      await this.syncTransaction.execute(transaction);
    } catch (error) {
      this.logger.warn(`${transaction.uuid}: ${String(error)}`);
    }
  }
}
