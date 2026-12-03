import { Inject, Injectable, Logger } from '@nestjs/common';
import type {
  SQSBatchItemFailure,
  SQSBatchResponse,
  SQSEvent,
} from 'aws-lambda';
import { CONSTANTS } from '@modules/core/application/constants/constants';
import { type IUseCasePort } from '@modules/core/application/ports/user-case.port';
import {
  type IShipmentStep,
  NEXT_SHIPMENT_STATUS,
} from '@modules/deliveries/domain/entity/delivery.entity';

@Injectable()
export class ShipmentConsumer {
  private readonly logger = new Logger(ShipmentConsumer.name);

  constructor(
    @Inject(CONSTANTS.ADVANCE_SHIPMENT_USE_CASE)
    private readonly advanceShipment: IUseCasePort<IShipmentStep, void>,
  ) {}

  async handle(event: SQSEvent): Promise<SQSBatchResponse> {
    const batchItemFailures: SQSBatchItemFailure[] = [];

    for (const record of event.Records) {
      const step = this.parse(record.body);
      if (!step) {
        this.logger.error(`Invalid shipment message ${record.messageId}`);
        batchItemFailures.push({ itemIdentifier: record.messageId });
        continue;
      }

      const result = await this.advanceShipment.execute(step);
      if (result.isErr()) {
        this.logger.warn(`${step.transactionUuid}: ${result.error.message}`);
        batchItemFailures.push({ itemIdentifier: record.messageId });
      }
    }

    return { batchItemFailures };
  }

  private parse(body: string): IShipmentStep | null {
    try {
      const message = JSON.parse(body) as Partial<IShipmentStep>;
      const isValid =
        typeof message.transactionUuid === 'string' &&
        typeof message.from === 'string' &&
        NEXT_SHIPMENT_STATUS[message.from] === message.to;
      return isValid ? (message as IShipmentStep) : null;
    } catch {
      return null;
    }
  }
}
