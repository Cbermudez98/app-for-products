import type { INestApplicationContext } from '@nestjs/common';
import { StalledShipmentsJob } from './modules/deliveries/infrastructure/jobs/stalled-shipments.job';
import { TransactionSyncService } from './modules/transactions/infrastructure/services/transaction-sync.service';
import { runScheduledJobs, SCHEDULED_JOBS } from './scheduled-jobs';

describe('runScheduledJobs', () => {
  const calls: string[] = [];
  const transactionSync = {
    run: jest.fn(() => {
      calls.push('transactions');
      return Promise.resolve();
    }),
  };
  const stalledShipments = {
    run: jest.fn(() => {
      calls.push('shipments');
      return Promise.resolve();
    }),
  };
  let app: { get: jest.Mock };

  beforeEach(() => {
    calls.length = 0;
    app = {
      get: jest.fn((job: unknown) =>
        job === TransactionSyncService ? transactionSync : stalledShipments,
      ),
    };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('validates the payments before looking at the shipments', async () => {
    await runScheduledJobs(app as unknown as INestApplicationContext);

    expect(SCHEDULED_JOBS).toEqual([
      TransactionSyncService,
      StalledShipmentsJob,
    ]);
    expect(calls).toEqual(['transactions', 'shipments']);
  });
});
