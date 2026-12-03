import { Logger } from '@nestjs/common';
import type { SQSRecord } from 'aws-lambda';
import { errAsync, okAsync } from 'neverthrow';
import { IUseCasePort } from '@modules/core/application/ports/user-case.port';
import { IShipmentStep } from '@modules/deliveries/domain/entity/delivery.entity';
import { UnexpectedError } from '@modules/shared/domain/errors/unexpected.error';
import { ShipmentConsumer } from './shipment.consumer';

describe('ShipmentConsumer', () => {
  const step: IShipmentStep = {
    transactionUuid: 'tx-1',
    from: 'ASSIGNED',
    to: 'PICKED_UP',
  };

  const record = (messageId: string, body: string) =>
    ({ messageId, body }) as SQSRecord;

  let advanceShipment: jest.Mocked<IUseCasePort<IShipmentStep, void>>;
  let consumer: ShipmentConsumer;

  beforeEach(() => {
    advanceShipment = { execute: jest.fn() };
    advanceShipment.execute.mockReturnValue(okAsync(undefined));
    jest.spyOn(Logger.prototype, 'error').mockImplementation();
    jest.spyOn(Logger.prototype, 'warn').mockImplementation();
    consumer = new ShipmentConsumer(advanceShipment);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('advances the shipment of every message', async () => {
    const response = await consumer.handle({
      Records: [
        record('message-1', JSON.stringify(step)),
        record(
          'message-2',
          JSON.stringify({ ...step, from: 'PICKED_UP', to: 'IN_TRANSIT' }),
        ),
      ],
    });

    expect(advanceShipment.execute).toHaveBeenCalledTimes(2);
    expect(advanceShipment.execute).toHaveBeenCalledWith(step);
    expect(response).toEqual({ batchItemFailures: [] });
  });

  it('returns only the failed messages so SQS retries them', async () => {
    advanceShipment.execute
      .mockReturnValueOnce(errAsync(new UnexpectedError(new Error('db down'))))
      .mockReturnValueOnce(okAsync(undefined));

    const response = await consumer.handle({
      Records: [
        record('message-1', JSON.stringify(step)),
        record('message-2', JSON.stringify(step)),
      ],
    });

    expect(response).toEqual({
      batchItemFailures: [{ itemIdentifier: 'message-1' }],
    });
  });

  it('rejects messages that are not a valid step', async () => {
    const response = await consumer.handle({
      Records: [
        record('broken', '{not json'),
        record(
          'skipped',
          JSON.stringify({ ...step, from: 'ASSIGNED', to: 'DELIVERED' }),
        ),
        record('anonymous', JSON.stringify({ from: 'ASSIGNED' })),
      ],
    });

    expect(advanceShipment.execute).not.toHaveBeenCalled();
    expect(response.batchItemFailures).toEqual([
      { itemIdentifier: 'broken' },
      { itemIdentifier: 'skipped' },
      { itemIdentifier: 'anonymous' },
    ]);
  });
});
