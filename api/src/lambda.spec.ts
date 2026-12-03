import serverlessExpress from '@codegenie/serverless-express';
import { NestFactory } from '@nestjs/core';
import type { Context } from 'aws-lambda';
import { configureApp } from './app.setup';
import { handler } from './lambda';

jest.mock('@codegenie/serverless-express', () => jest.fn());
jest.mock('./app.setup', () => ({
  configureApp: jest.fn((app: unknown) => app),
}));
jest.mock('./app.module', () => ({ AppModule: class {} }));

describe('lambda handler', () => {
  const expressApp = {};
  const proxy = jest.fn();
  const app = {
    init: jest.fn(),
    getHttpAdapter: () => ({ getInstance: () => expressApp }),
  };
  const context = {} as Context;
  let create: jest.SpyInstance;

  beforeEach(() => {
    create = jest.spyOn(NestFactory, 'create').mockResolvedValue(app as never);
    jest.mocked(serverlessExpress).mockReturnValue(proxy as never);
    proxy.mockResolvedValue({ statusCode: 200 });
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
});
