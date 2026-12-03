import { Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ModuleRef } from '@nestjs/core';
import { okAsync, type ResultAsync } from 'neverthrow';
import { CONSTANTS } from '@modules/core/application/constants/constants';
import { type IUseCasePort } from '@modules/core/application/ports/user-case.port';
import { IEnv } from '@modules/core/infrastructure/config/env.schema';
import { IShipmentStep } from '@modules/deliveries/domain/entity/delivery.entity';
import { IShipmentQueuePort } from '@modules/deliveries/domain/port/shipment-queue.port';
import { DomainError } from '@modules/shared/domain/errors/domain.error';

export class InProcessShipmentQueueService
  implements IShipmentQueuePort, OnModuleDestroy
{
  private readonly logger = new Logger(InProcessShipmentQueueService.name);
  private readonly timers = new Set<NodeJS.Timeout>();
  private readonly delayMs: number;

  constructor(
    private readonly moduleRef: ModuleRef,
    configService: ConfigService<IEnv, true>,
  ) {
    this.delayMs =
      configService.get('SHIPMENT_STEP_DELAY_SECONDS', { infer: true }) * 1000;
  }

  enqueue(step: IShipmentStep): ResultAsync<void, DomainError> {
    const timer = setTimeout(() => {
      this.timers.delete(timer);
      void this.deliver(step);
    }, this.delayMs);
    timer.unref();
    this.timers.add(timer);
    return okAsync(undefined);
  }

  onModuleDestroy(): void {
    this.timers.forEach((timer) => clearTimeout(timer));
    this.timers.clear();
  }

  private async deliver(step: IShipmentStep): Promise<void> {
    const advanceShipment = this.moduleRef.get<
      IUseCasePort<IShipmentStep, void>
    >(CONSTANTS.ADVANCE_SHIPMENT_USE_CASE, { strict: false });
    const result = await advanceShipment.execute(step);
    if (result.isErr()) {
      this.logger.warn(`${step.transactionUuid}: ${result.error.message}`);
    }
  }
}
