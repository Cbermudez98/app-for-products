import { ITransaction } from '@modules/transactions/domain/entity/transaction.entity';
import { GetTransactionUseCase } from '.';

const pending: ITransaction = {
  uuid: 'tx-1',
  productUuid: 'product-1',
  status: 'PENDING',
  deliveryStatus: 'PENDING',
  gatewayId: null,
  productAmountInCents: 1000,
  baseFeeInCents: 100,
  deliveryFeeInCents: 200,
  totalInCents: 1300,
  createdAt: new Date(),
};

describe('GetTransactionUseCase', () => {
  it('returns the synchronized transaction', async () => {
    const port = {
      create: jest.fn(),
      findById: jest.fn().mockResolvedValue(pending),
      findPending: jest.fn(),
      setGatewayId: jest.fn(),
      finalize: jest.fn(),
    };
    const sync = {
      execute: jest.fn().mockResolvedValue({ ...pending, status: 'APPROVED' }),
    };

    const result = await new GetTransactionUseCase(port, sync).execute('tx-1');

    expect(port.findById).toHaveBeenCalledWith('tx-1');
    expect(sync.execute).toHaveBeenCalledWith(pending);
    expect(result.status).toBe('APPROVED');
  });
});
