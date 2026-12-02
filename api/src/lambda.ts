import serverlessExpress from '@codegenie/serverless-express';
import { NestFactory } from '@nestjs/core';
import type { Context, Handler } from 'aws-lambda';
import { AppModule } from './app.module';
import { configureApp } from './app.setup';

let server: Promise<Handler> | undefined;

const bootstrap = async (): Promise<Handler> => {
  const app = configureApp(await NestFactory.create(AppModule));
  await app.init();
  return serverlessExpress({ app: app.getHttpAdapter().getInstance() });
};

export const handler = async (
  event: unknown,
  context: Context,
): Promise<unknown> => {
  server ??= bootstrap();
  const proxy = await server;
  return proxy(event, context, () => undefined);
};
