import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SendMessageCommand, SQSClient } from '@aws-sdk/client-sqs';
import { ResultAsync } from 'neverthrow';
import { IEnv } from '@modules/core/infrastructure/config/env.schema';
import { IShipmentStep } from '@modules/deliveries/domain/entity/delivery.entity';
import { IShipmentQueuePort } from '@modules/deliveries/domain/port/shipment-queue.port';
import { DomainError } from '@modules/shared/domain/errors/domain.error';
import { toDomainError } from '@modules/shared/domain/errors/unexpected.error';

export class SqsShipmentQueueService implements IShipmentQueuePort {
  private readonly logger = new Logger(SqsShipmentQueueService.name);
  private readonly client: SQSClient;
  private readonly queueUrl: string;
  private readonly delaySeconds: number;

  constructor(configService: ConfigService<IEnv, true>) {
    this.client = new SQSClient({
      region: configService.get('AWS_REGION', { infer: true }),
    });
    this.queueUrl = configService.get('SHIPMENT_QUEUE_URL', { infer: true });
    this.delaySeconds = configService.get('SHIPMENT_STEP_DELAY_SECONDS', {
      infer: true,
    });
  }

  enqueue(step: IShipmentStep): ResultAsync<void, DomainError> {
    return ResultAsync.fromPromise(
      this.client.send(
        new SendMessageCommand({
          QueueUrl: this.queueUrl,
          MessageBody: JSON.stringify(step),
          DelaySeconds: this.delaySeconds,
        }),
      ),
      toDomainError,
    )
      .map(() => undefined)
      .mapErr((error) => {
        this.logger.error(
          `${step.transactionUuid}: could not enqueue ${step.to}`,
          error.cause,
        );
        return error;
      });
  }
}
