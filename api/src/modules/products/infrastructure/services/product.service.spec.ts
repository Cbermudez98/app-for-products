import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ProductNotFoundError } from '@modules/products/domain/errors/product.errors';
import { UnexpectedError } from '@modules/shared/domain/errors/unexpected.error';
import { ProductEntity } from '../entity/product.entity';
import { ProductService } from './product.service';

describe('ProductService', () => {
  const headphones = {
    uuid: 'product-1',
    name: 'Headphones',
    description: 'Wireless',
    price: 1000,
    stock: 5,
    image: 'headphones.png',
  };

  let repository: { find: jest.Mock; findOneBy: jest.Mock };
  let service: ProductService;

  beforeEach(async () => {
    repository = { find: jest.fn(), findOneBy: jest.fn() };
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductService,
        { provide: getRepositoryToken(ProductEntity), useValue: repository },
      ],
    }).compile();

    service = module.get(ProductService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('lists the products sorted by name', async () => {
    repository.find.mockResolvedValue([headphones]);

    const result = await service.getProducts();

    expect(repository.find).toHaveBeenCalledWith({ order: { name: 'ASC' } });
    expect(result._unsafeUnwrap()).toEqual([headphones]);
  });

  it('reports a database failure while listing', async () => {
    repository.find.mockRejectedValue(new Error('db down'));

    const result = await service.getProducts();

    expect(result._unsafeUnwrapErr()).toBeInstanceOf(UnexpectedError);
  });

  it('finds a product by its uuid', async () => {
    repository.findOneBy.mockResolvedValue(headphones);

    const result = await service.getProductById('product-1');

    expect(repository.findOneBy).toHaveBeenCalledWith({ uuid: 'product-1' });
    expect(result._unsafeUnwrap()).toEqual(headphones);
  });

  it('reports a product that does not exist', async () => {
    repository.findOneBy.mockResolvedValue(null);

    const result = await service.getProductById('product-1');

    expect(result._unsafeUnwrapErr()).toBeInstanceOf(ProductNotFoundError);
  });
});
