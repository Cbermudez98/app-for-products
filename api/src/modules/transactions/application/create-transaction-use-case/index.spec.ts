import {
  PaymentRejectedError,
  PaymentResultUnknownError,
} from '@modules/payments/domain/errors/payment.errors';
import { ITransaction } from '@modules/transactions/domain/entity/transaction.entity';
import { CreateTransactionUseCase } from '.';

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

const body = {
  uuid: 'tx-1',
  productUuid: 'product-1',
  cardToken: 'tok',
  termsToken: 'terms',
  personalDataToken: 'personal',
  customer: {
    firstName: 'Ana',
    lastName: 'Prueba',
    email: 'test@example.com',
    phone: '3000000000',
  },
  delivery: { address: 'Calle 1', department: 'Antioquia', city: 'Medellín' },
};

const fees = { baseFeeInCents: 100, deliveryFeeInCents: 200 };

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
  return {
    port,
    gateway,
    create: new CreateTransactionUseCase(port, gateway, fees),
  };
};

describe('CreateTransactionUseCase', () => {
  it('charges the total using the transaction as reference', async () => {
    const { create, gateway, port } = setup();
    gateway.createPayment.mockResolvedValue(payment('PENDING'));

    const result = await create.execute(body);

    expect(gateway.createPayment).toHaveBeenCalledWith(
      expect.objectContaining({ reference: 'tx-1', amountInCents: 1300 }),
    );
    expect(port.setGatewayId).toHaveBeenCalledWith('tx-1', 'gateway-1');
    expect(port.finalize).not.toHaveBeenCalled();
    expect(result.status).toBe('PENDING');
  });

  it('does not charge twice when the transaction already exists', async () => {
    const { create, gateway, port } = setup();
    port.create.mockResolvedValue({ transaction: pending, isNew: false });

    await create.execute(body);

    expect(gateway.createPayment).not.toHaveBeenCalled();
  });

  it('stays pending when the gateway result is unknown', async () => {
    const { create, gateway, port } = setup();
    gateway.createPayment.mockRejectedValue(new PaymentResultUnknownError());

    const result = await create.execute(body);

    expect(result.status).toBe('PENDING');
    expect(port.finalize).not.toHaveBeenCalled();
  });

  it('ends in error when the gateway rejects the charge', async () => {
    const { create, gateway, port } = setup();
    gateway.createPayment.mockRejectedValue(new PaymentRejectedError());

    await create.execute(body);

    expect(port.finalize).toHaveBeenCalledWith('tx-1', 'ERROR');
  });

  it('stays pending when something unexpected fails', async () => {
    const { create, gateway, port } = setup();
    gateway.createPayment.mockRejectedValue(new TypeError('bug'));

    await expect(create.execute(body)).rejects.toThrow('bug');
    expect(port.finalize).not.toHaveBeenCalled();
  });
});
