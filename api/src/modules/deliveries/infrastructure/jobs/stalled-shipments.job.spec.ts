import { Logger } from '@nestjs/common';
import { errAsync, okAsync } from 'neverthrow';
import { IUseCasePort } from '@modules/core/application/ports/user-case.port';
import { UnexpectedError } from '@modules/shared/domain/errors/unexpected.error';
import { StalledShipmentsJob } from './stalled-shipments.job';

describe('StalledShipmentsJob', () => {
  let failStalledShipments: jest.Mocked<IUseCasePort<void, number>>;
  let job: StalledShipmentsJob;

  beforeEach(() => {
    failStalledShipments = { execute: jest.fn() };
    failStalledShipments.execute.mockReturnValue(okAsync(2));
    jest.spyOn(Logger.prototype, 'warn').mockImplementation();
    jest.spyOn(Logger.prototype, 'error').mockImplementation();
    job = new StalledShipmentsJob(failStalledShipments);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('fails the stalled shipments and reports how many', async () => {
    await job.run();

    expect(failStalledShipments.execute).toHaveBeenCalledTimes(1);
    expect(Logger.prototype.warn).toHaveBeenCalledWith(
      'Failed 2 stalled shipments and restored their stock',
    );
  });

  it('stays quiet when nothing is stalled', async () => {
    failStalledShipments.execute.mockReturnValue(okAsync(0));

    await job.run();

    expect(Logger.prototype.warn).not.toHaveBeenCalled();
  });

  it('logs when the shipments cannot be failed', async () => {
    failStalledShipments.execute.mockReturnValue(
      errAsync(new UnexpectedError(new Error('db down'))),
    );

    await job.run();

    expect(Logger.prototype.error).toHaveBeenCalledWith(
      'An unexpected error occurred',
      expect.any(Error),
    );
  });
});
