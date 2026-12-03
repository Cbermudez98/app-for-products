import { errAsync, okAsync } from 'neverthrow';
import { IDeliveryPort } from '@modules/deliveries/domain/port/delivery.port';
import { UnexpectedError } from '@modules/shared/domain/errors/unexpected.error';
import { FailStalledShipmentsUseCase, STALLED_AFTER_MS } from '.';

describe('FailStalledShipmentsUseCase', () => {
  const now = new Date('2026-12-02T10:00:00Z');

  let deliveryPort: jest.Mocked<IDeliveryPort>;
  let useCase: FailStalledShipmentsUseCase;

  beforeEach(() => {
    jest.useFakeTimers({ now });
    deliveryPort = {
      findByTransaction: jest.fn(),
      advance: jest.fn(),
      failStalled: jest.fn(),
    };
    deliveryPort.failStalled.mockReturnValue(okAsync(2));
    useCase = new FailStalledShipmentsUseCase(deliveryPort);
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.clearAllMocks();
  });

  it('fails the shipments that have not moved for five minutes', async () => {
    const result = await useCase.execute();

    expect(STALLED_AFTER_MS).toBe(5 * 60 * 1000);
    expect(deliveryPort.failStalled).toHaveBeenCalledWith(
      new Date(now.getTime() - STALLED_AFTER_MS),
    );
    expect(result._unsafeUnwrap()).toBe(2);
  });

  it('reports when the stalled shipments cannot be failed', async () => {
    const failure = new UnexpectedError(new Error('db down'));
    deliveryPort.failStalled.mockReturnValue(errAsync(failure));

    const result = await useCase.execute();

    expect(result._unsafeUnwrapErr()).toBe(failure);
  });
});
