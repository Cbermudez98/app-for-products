import serverlessExpress from '@codegenie/serverless-express';
import type { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { Context, Handler, SQSEvent } from 'aws-lambda';
import { AppModule } from './app.module';
import { configureApp } from './app.setup';
import { ShipmentConsumer } from './modules/deliveries/infrastructure/consumers/shipment.consumer';
import { runScheduledJobs } from './scheduled-jobs';

interface IRuntime {
  app: INestApplication;
  proxy: Handler;
}

interface IScheduledEvent {
  source: string;
  'detail-type': string;
}

let runtime: Promise<IRuntime> | undefined;

const bootstrap = async (): Promise<IRuntime> => {
  const app = configureApp(await NestFactory.create(AppModule));
  await app.init();
  return {
    app,
    proxy: serverlessExpress({ app: app.getHttpAdapter().getInstance() }),
  };
};

const isScheduledEvent = (event: unknown): boolean => {
  const scheduled = event as Partial<IScheduledEvent> | null;
  return (
    scheduled?.source === 'aws.events' &&
    scheduled['detail-type'] === 'Scheduled Event'
  );
};

const isSqsEvent = (event: unknown): event is SQSEvent => {
  const records = (event as Partial<SQSEvent> | null)?.Records;
  return Array.isArray(records) && records[0]?.eventSource === 'aws:sqs';
};

export const handler = async (
  event: unknown,
  context: Context,
): Promise<unknown> => {
  runtime ??= bootstrap();
  const { app, proxy } = await runtime;

  if (isScheduledEvent(event)) return runScheduledJobs(app);
  if (isSqsEvent(event)) return app.get(ShipmentConsumer).handle(event);
  return proxy(event, context, () => undefined);
};
