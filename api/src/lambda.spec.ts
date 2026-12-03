import serverlessExpress from '@codegenie/serverless-express';
import { NestFactory } from '@nestjs/core';
import type { Context, SQSEvent } from 'aws-lambda';
import { configureApp } from './app.setup';
import { handler } from './lambda';
import { ShipmentConsumer } from './modules/deliveries/infrastructure/consumers/shipment.consumer';
import { StalledShipmentsJob } from './modules/deliveries/infrastructure/jobs/stalled-shipments.job';
import { TransactionSyncService } from './modules/transactions/infrastructure/services/transaction-sync.service';

jest.mock('@codegenie/serverless-express', () => jest.fn());
jest.mock('./app.setup', () => ({
  configureApp: jest.fn((app: unknown) => app),
}));
jest.mock('./app.module', () => ({ AppModule: class {} }));

describe('lambda handler', () => {
  const expressApp = {};
  const proxy = jest.fn();
  const transactionSync = { run: jest.fn() };
  const stalledShipments = { run: jest.fn() };
  const shipmentConsumer = { handle: jest.fn() };
  const providers = new Map<unknown, unknown>([
    [TransactionSyncService, transactionSync],
    [StalledShipmentsJob, stalledShipments],
    [ShipmentConsumer, shipmentConsumer],
  ]);
  const app = {
    init: jest.fn(),
    get: jest.fn((token: unknown) => providers.get(token)),
    getHttpAdapter: () => ({ getInstance: () => expressApp }),
  };
  const context = {} as Context;
  const scheduledEvent = {
    source: 'aws.events',
    'detail-type': 'Scheduled Event',
  };
  const sqsEvent = {
    Records: [{ messageId: 'message-1', eventSource: 'aws:sqs', body: '{}' }],
  } as SQSEvent;
  let create: jest.SpyInstance;

  beforeEach(() => {
    create = jest.spyOn(NestFactory, 'create').mockResolvedValue(app as never);
    jest.mocked(serverlessExpress).mockReturnValue(proxy as never);
    proxy.mockResolvedValue({ statusCode: 200 });
    shipmentConsumer.handle.mockResolvedValue({ batchItemFailures: [] });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('exposes the async signature that Node.js 24 requires', () => {
    expect(handler).toHaveLength(2);
  });

  it('boots the app once and reuses it on the next requests', async () => {
    const first = await handler({ path: '/health' }, context);
    await handler({ path: '/products' }, context);

    expect(first).toEqual({ statusCode: 200 });
    expect(create).toHaveBeenCalledTimes(1);
    expect(configureApp).toHaveBeenCalledWith(app);
    expect(app.init).toHaveBeenCalledTimes(1);
    expect(serverlessExpress).toHaveBeenCalledWith({ app: expressApp });
    expect(proxy).toHaveBeenCalledTimes(2);
    expect(proxy).toHaveBeenLastCalledWith(
      { path: '/products' },
      context,
      expect.any(Function),
    );
  });

  it('runs the scheduled jobs on the EventBridge schedule', async () => {
    await handler(scheduledEvent, context);

    expect(transactionSync.run).toHaveBeenCalledTimes(1);
    expect(stalledShipments.run).toHaveBeenCalledTimes(1);
    expect(proxy).not.toHaveBeenCalled();
  });

  it('hands the queue messages to the shipment consumer', async () => {
    const response = await handler(sqsEvent, context);

    expect(shipmentConsumer.handle).toHaveBeenCalledWith(sqsEvent);
    expect(response).toEqual({ batchItemFailures: [] });
    expect(proxy).not.toHaveBeenCalled();
  });

  it('treats any other event as an HTTP request', async () => {
    await handler({ source: 'aws.events', 'detail-type': 'Other' }, context);
    await handler({ Records: [{ eventSource: 'aws:sns' }] }, context);

    expect(transactionSync.run).not.toHaveBeenCalled();
    expect(shipmentConsumer.handle).not.toHaveBeenCalled();
    expect(proxy).toHaveBeenCalledTimes(2);
  });
});
