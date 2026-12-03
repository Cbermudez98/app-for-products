import type { INestApplicationContext } from '@nestjs/common';
import { StalledShipmentsJob } from './modules/deliveries/infrastructure/jobs/stalled-shipments.job';
import { TransactionSyncService } from './modules/transactions/infrastructure/services/transaction-sync.service';

export const SCHEDULED_JOBS = [TransactionSyncService, StalledShipmentsJob];

export const runScheduledJobs = async (
  app: INestApplicationContext,
): Promise<void> => {
  for (const job of SCHEDULED_JOBS) {
    await app.get(job).run();
  }
};
