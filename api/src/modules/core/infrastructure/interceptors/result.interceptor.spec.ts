import { CallHandler, ExecutionContext } from '@nestjs/common';
import { err, errAsync, ok, okAsync } from 'neverthrow';
import { lastValueFrom, of } from 'rxjs';
import { ProductNotFoundError } from '@modules/products/domain/errors/product.errors';
import { ResultInterceptor } from './result.interceptor';

describe('ResultInterceptor', () => {
  let interceptor: ResultInterceptor;
  let context: ExecutionContext;
  let next: jest.Mocked<CallHandler>;

  const handle = (value: unknown) => {
    next.handle.mockReturnValue(of(value));
    return lastValueFrom(interceptor.intercept(context, next));
  };

  beforeEach(() => {
    interceptor = new ResultInterceptor();
    context = {} as ExecutionContext;
    next = { handle: jest.fn() };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('returns the value of an async ok result', async () => {
    await expect(handle(okAsync({ name: 'Ana' }))).resolves.toEqual({
      name: 'Ana',
    });
  });

  it('returns the value of a sync ok result', async () => {
    await expect(handle(ok({ name: 'Ana' }))).resolves.toEqual({
      name: 'Ana',
    });
  });

  it('throws the error of an async err result', async () => {
    const notFound = new ProductNotFoundError('p-1');

    await expect(handle(errAsync(notFound))).rejects.toBe(notFound);
  });

  it('throws the error of a sync err result', async () => {
    const notFound = new ProductNotFoundError('p-1');

    await expect(handle(err(notFound))).rejects.toBe(notFound);
  });

  it('returns values that are not results untouched', async () => {
    await expect(handle({ name: 'Ana' })).resolves.toEqual({ name: 'Ana' });
  });
});
