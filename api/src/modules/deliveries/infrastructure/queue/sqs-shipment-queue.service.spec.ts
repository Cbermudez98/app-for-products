import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SendMessageCommand, SQSClient } from '@aws-sdk/client-sqs';
import { IEnv } from '@modules/core/infrastructure/config/env.schema';
import { UnexpectedError } from '@modules/shared/domain/errors/unexpected.error';
import { SqsShipmentQueueService } from './sqs-shipment-queue.service';

describe('SqsShipmentQueueService', () => {
  const env: Partial<IEnv> = {
    AWS_REGION: 'us-east-1',
    SHIPMENT_QUEUE_URL: 'https://sqs.us-east-1.amazonaws.com/123/shipments',
    SHIPMENT_STEP_DELAY_SECONDS: 60,
  };
  const step = {
    transactionUuid: 'tx-1',
    from: 'ASSIGNED' as const,
    to: 'PICKED_UP' as const,
  };

  let send: jest.SpyInstance;
  let service: SqsShipmentQueueService;

  beforeEach(() => {
    send = jest
      .spyOn(SQSClient.prototype, 'send')
      .mockResolvedValue({} as never);
    jest.spyOn(Logger.prototype, 'error').mockImplementation();
    service = new SqsShipmentQueueService({
      get: jest.fn((key: keyof IEnv) => env[key]),
    } as unknown as ConfigService<IEnv, true>);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('sends the step to the queue with the configured delay', async () => {
    const result = await service.enqueue(step);

    const [command] = send.mock.lastCall as [SendMessageCommand];
    expect(command).toBeInstanceOf(SendMessageCommand);
    expect(command.input).toEqual({
      QueueUrl: env.SHIPMENT_QUEUE_URL,
      MessageBody: JSON.stringify(step),
      DelaySeconds: 60,
    });
    expect(result.isOk()).toBe(true);
  });

  it('logs and reports when the queue rejects the message', async () => {
    send.mockRejectedValue(new Error('access denied'));

    const result = await service.enqueue(step);

    expect(result._unsafeUnwrapErr()).toBeInstanceOf(UnexpectedError);
    expect(Logger.prototype.error).toHaveBeenCalledWith(
      'tx-1: could not enqueue PICKED_UP',
      expect.any(Error),
    );
  });
});
