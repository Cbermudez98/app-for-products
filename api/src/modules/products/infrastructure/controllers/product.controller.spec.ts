import { okAsync } from 'neverthrow';
import { IUseCasePort } from '@modules/core/application/ports/user-case.port';
import { IAvailableProduct } from '@modules/products/domain/entity/available-product.entity';
import { ProductController } from './product.controller';

describe('ProductController', () => {
  const headphones: IAvailableProduct = {
    uuid: 'product-1',
    name: 'Headphones',
    description: 'Wireless',
    price: 1000,
    stock: 5,
    available: 4,
    image: 'headphones.png',
  };

  let getProducts: jest.Mocked<IUseCasePort<null, IAvailableProduct[]>>;
  let getProductById: jest.Mocked<IUseCasePort<string, IAvailableProduct>>;
  let controller: ProductController;

  beforeEach(() => {
    getProducts = { execute: jest.fn() };
    getProductById = { execute: jest.fn() };
    controller = new ProductController(getProducts, getProductById);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('returns the result of listing the products', async () => {
    getProducts.execute.mockReturnValue(okAsync([headphones]));

    const result = await controller.getProducts();

    expect(result._unsafeUnwrap()).toEqual([headphones]);
  });

  it('returns the result of looking up one product', async () => {
    getProductById.execute.mockReturnValue(okAsync(headphones));

    const result = await controller.getProduct('product-1');

    expect(getProductById.execute).toHaveBeenCalledWith('product-1');
    expect(result._unsafeUnwrap()).toEqual(headphones);
  });
});
