import { errAsync, okAsync } from 'neverthrow';
import { IProduct } from '@modules/products/domain/entity/product.entity';
import { ProductNotFoundError } from '@modules/products/domain/errors/product.errors';
import { IProductPort } from '@modules/products/domain/port/product.port';
import { IStockReservationPort } from '@modules/products/domain/port/stock-reservation.port';
import { GetProductByIdUseCase } from '.';

describe('GetProductByIdUseCase', () => {
  const headphones: IProduct = {
    uuid: 'product-1',
    name: 'Headphones',
    description: 'Wireless',
    price: 1000,
    stock: 5,
    image: 'headphones.png',
  };

  let productPort: jest.Mocked<IProductPort>;
  let stockReservation: jest.Mocked<IStockReservationPort>;
  let useCase: GetProductByIdUseCase;

  beforeEach(() => {
    productPort = { getProducts: jest.fn(), getProductById: jest.fn() };
    stockReservation = { countReserved: jest.fn() };

    productPort.getProductById.mockReturnValue(okAsync(headphones));
    stockReservation.countReserved.mockReturnValue(okAsync({ 'product-1': 1 }));

    useCase = new GetProductByIdUseCase(productPort, stockReservation);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('returns the product with the units that are not reserved', async () => {
    const result = await useCase.execute('product-1');

    expect(stockReservation.countReserved).toHaveBeenCalledWith(['product-1']);
    expect(result._unsafeUnwrap()).toEqual({ ...headphones, available: 4 });
  });

  it('does not look for reservations of a product that does not exist', async () => {
    const notFound = new ProductNotFoundError('product-1');
    productPort.getProductById.mockReturnValue(errAsync(notFound));

    const result = await useCase.execute('product-1');

    expect(stockReservation.countReserved).not.toHaveBeenCalled();
    expect(result._unsafeUnwrapErr()).toBe(notFound);
  });
});
