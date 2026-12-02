import { errAsync, okAsync } from 'neverthrow';
import { IProduct } from '@modules/products/domain/entity/product.entity';
import { IProductPort } from '@modules/products/domain/port/product.port';
import { IStockReservationPort } from '@modules/products/domain/port/stock-reservation.port';
import { UnexpectedError } from '@modules/shared/domain/errors/unexpected.error';
import { GetProductUseCase } from '.';

describe('GetProductUseCase', () => {
  const headphones: IProduct = {
    uuid: 'product-1',
    name: 'Headphones',
    description: 'Wireless',
    price: 1000,
    stock: 5,
    image: 'headphones.png',
  };

  const keyboard: IProduct = {
    ...headphones,
    uuid: 'product-2',
    name: 'Keyboard',
    stock: 1,
  };

  let productPort: jest.Mocked<IProductPort>;
  let stockReservation: jest.Mocked<IStockReservationPort>;
  let useCase: GetProductUseCase;

  beforeEach(() => {
    productPort = { getProducts: jest.fn(), getProductById: jest.fn() };
    stockReservation = { countReserved: jest.fn() };

    productPort.getProducts.mockReturnValue(okAsync([headphones, keyboard]));
    stockReservation.countReserved.mockReturnValue(okAsync({}));

    useCase = new GetProductUseCase(productPort, stockReservation);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('shows the whole stock when nothing is reserved', async () => {
    const result = await useCase.execute();

    expect(stockReservation.countReserved).toHaveBeenCalledWith([
      'product-1',
      'product-2',
    ]);
    expect(result._unsafeUnwrap().map(({ available }) => available)).toEqual([
      5, 1,
    ]);
  });

  it('subtracts the units reserved by pending payments', async () => {
    stockReservation.countReserved.mockReturnValue(
      okAsync({ 'product-1': 2, 'product-2': 1 }),
    );

    const result = await useCase.execute();

    expect(result._unsafeUnwrap().map(({ available }) => available)).toEqual([
      3, 0,
    ]);
  });

  it('never shows negative availability', async () => {
    stockReservation.countReserved.mockReturnValue(okAsync({ 'product-2': 3 }));

    const result = await useCase.execute();

    expect(result._unsafeUnwrap()[1].available).toBe(0);
  });

  it('keeps the physical stock untouched', async () => {
    stockReservation.countReserved.mockReturnValue(okAsync({ 'product-1': 2 }));

    const result = await useCase.execute();

    expect(result._unsafeUnwrap()[0].stock).toBe(5);
  });

  it('reports when the reservations cannot be read', async () => {
    const unexpected = new UnexpectedError(new Error('db down'));
    stockReservation.countReserved.mockReturnValue(errAsync(unexpected));

    const result = await useCase.execute();

    expect(result._unsafeUnwrapErr()).toBe(unexpected);
  });
});
