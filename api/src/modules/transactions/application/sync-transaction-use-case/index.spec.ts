import { ITransaction } from '@modules/transactions/domain/entity/transaction.entity';
import { SyncTransactionUseCase } from '.';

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

const payment = (status: ITransaction['status']) => ({
  id: 'gateway-1',
  reference: 'tx-1',
  status,
  amountInCents: 1300,
});

const setup = () => {
  const port = {
    create: jest.fn().mockResolvedValue({ transaction: pending, isNew: true }),
    findById: jest.fn().mockResolvedValue(pending),
    findPending: jest.fn(),
    setGatewayId: jest.fn(),
    finalize: jest.fn((_uuid: string, status: ITransaction['status']) =>
      Promise.resolve({ ...pending, status }),
    ),
  };
  const gateway = {
    getAcceptance: jest.fn(),
    getEncryptionKey: jest.fn(),
    createPayment: jest.fn(),
    getPayment: jest.fn(),
    findByReference: jest.fn(),
  };
  return { port, gateway, sync: new SyncTransactionUseCase(port, gateway) };
};

describe('SyncTransactionUseCase', () => {
  it.each(['APPROVED', 'DECLINED'] as const)(
    'finalizes a %s payment',
    async (status) => {
      const { sync, gateway, port } = setup();
      gateway.getPayment.mockResolvedValue(payment(status));

      await sync.execute({ ...pending, gatewayId: 'gateway-1' });

      expect(port.finalize).toHaveBeenCalledWith('tx-1', status);
    },
  );

  it('ignores transactions that already ended', async () => {
    const { sync, gateway } = setup();

    await sync.execute({ ...pending, status: 'APPROVED' });

    expect(gateway.findByReference).not.toHaveBeenCalled();
    expect(gateway.getPayment).not.toHaveBeenCalled();
  });

  it('recovers the payment by reference', async () => {
    const { sync, gateway, port } = setup();
    gateway.findByReference.mockResolvedValue(payment('APPROVED'));

    await sync.execute(pending);

    expect(port.setGatewayId).toHaveBeenCalledWith('tx-1', 'gateway-1');
    expect(port.finalize).toHaveBeenCalledWith('tx-1', 'APPROVED');
  });

  it('waits before giving up on an unknown payment', async () => {
    const { sync, gateway, port } = setup();
    gateway.findByReference.mockResolvedValue(null);

    await sync.execute(pending);
    expect(port.finalize).not.toHaveBeenCalled();

    const old = new Date(Date.now() - 11 * 60 * 1000);
    await sync.execute({ ...pending, createdAt: old });
    expect(port.finalize).toHaveBeenCalledWith('tx-1', 'ERROR');
  });
});
