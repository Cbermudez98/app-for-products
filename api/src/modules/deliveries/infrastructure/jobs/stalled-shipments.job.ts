import { Inject, Injectable, Logger } from '@nestjs/common';
import { CONSTANTS } from '@modules/core/application/constants/constants';
import { type IUseCasePort } from '@modules/core/application/ports/user-case.port';

@Injectable()
export class StalledShipmentsJob {
  private readonly logger = new Logger(StalledShipmentsJob.name);

  constructor(
    @Inject(CONSTANTS.FAIL_STALLED_SHIPMENTS_USE_CASE)
    private readonly failStalledShipments: IUseCasePort<void, number>,
  ) {}

  async run(): Promise<void> {
    const result = await this.failStalledShipments.execute();
    if (result.isErr()) {
      this.logger.error(result.error.message, result.error.cause);
      return;
    }
    if (result.value > 0) {
      this.logger.warn(
        `Failed ${result.value} stalled shipments and restored their stock`,
      );
    }
  }
}
