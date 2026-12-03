import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ModuleRef } from '@nestjs/core';
import { errAsync, okAsync } from 'neverthrow';
import { CONSTANTS } from '@modules/core/application/constants/constants';
import { IUseCasePort } from '@modules/core/application/ports/user-case.port';
import { IEnv } from '@modules/core/infrastructure/config/env.schema';
import { IShipmentStep } from '@modules/deliveries/domain/entity/delivery.entity';
import { UnexpectedError } from '@modules/shared/domain/errors/unexpected.error';
import { InProcessShipmentQueueService } from './in-process-shipment-queue.service';

describe('InProcessShipmentQueueService', () => {
  const step: IShipmentStep = {
    transactionUuid: 'tx-1',
    from: 'ASSIGNED',
    to: 'PICKED_UP',
  };

  let advanceShipment: jest.Mocked<IUseCasePort<IShipmentStep, void>>;
  let moduleRef: { get: jest.Mock };
  let service: InProcessShipmentQueueService;

  beforeEach(() => {
    jest.useFakeTimers();
    advanceShipment = { execute: jest.fn() };
    advanceShipment.execute.mockReturnValue(okAsync(undefined));
    moduleRef = { get: jest.fn().mockReturnValue(advanceShipment) };
    jest.spyOn(Logger.prototype, 'warn').mockImplementation();
    service = new InProcessShipmentQueueService(
      moduleRef as unknown as ModuleRef,
      { get: jest.fn(() => 60) } as unknown as ConfigService<IEnv, true>,
    );
  });

  afterEach(() => {
    service.onModuleDestroy();
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('advances the shipment after the configured delay', async () => {
    const result = await service.enqueue(step);
    await jest.advanceTimersByTimeAsync(59_000);
    expect(advanceShipment.execute).not.toHaveBeenCalled();

    await jest.advanceTimersByTimeAsync(1_000);

    expect(result.isOk()).toBe(true);
    expect(moduleRef.get).toHaveBeenCalledWith(
      CONSTANTS.ADVANCE_SHIPMENT_USE_CASE,
      { strict: false },
    );
    expect(advanceShipment.execute).toHaveBeenCalledWith(step);
  });

  it('logs when the step cannot be applied', async () => {
    advanceShipment.execute.mockReturnValue(
      errAsync(new UnexpectedError(new Error('db down'))),
    );

    await service.enqueue(step);
    await jest.advanceTimersByTimeAsync(60_000);

    expect(Logger.prototype.warn).toHaveBeenCalledWith(
      'tx-1: An unexpected error occurred',
    );
  });

  it('drops the pending steps when the app stops', async () => {
    await service.enqueue(step);
    service.onModuleDestroy();

    await jest.advanceTimersByTimeAsync(60_000);

    expect(advanceShipment.execute).not.toHaveBeenCalled();
  });
});
