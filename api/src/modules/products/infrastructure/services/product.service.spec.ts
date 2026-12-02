import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ProductEntity } from '../entity/product.entity';
import { ProductService } from './product.service';

describe('ProductService', () => {
  let service: ProductService;
  const repository = { find: jest.fn() };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductService,
        {
          provide: getRepositoryToken(ProductEntity),
          useValue: repository,
        },
      ],
    }).compile();

    service = module.get<ProductService>(ProductService);
  });

  it('should return the products from the repository', async () => {
    const products = [{ uuid: 'uuid', name: 'Product' }];
    repository.find.mockResolvedValue(products);

    const result = await service.getProducts();

    expect(result._unsafeUnwrap()).toEqual(products);
  });
});
