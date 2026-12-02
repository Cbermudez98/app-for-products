import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { errAsync, okAsync, ResultAsync } from 'neverthrow';
import { Repository } from 'typeorm';
import { IProduct } from '@modules/products/domain/entity/product.entity';
import { ProductNotFoundError } from '@modules/products/domain/errors/product.errors';
import { IProductPort } from '@modules/products/domain/port/product.port';
import { DomainError } from '@modules/shared/domain/errors/domain.error';
import { toDomainError } from '@modules/shared/domain/errors/unexpected.error';
import { ProductEntity } from '../entity/product.entity';

@Injectable()
export class ProductService implements IProductPort {
  constructor(
    @InjectRepository(ProductEntity)
    private readonly productRepository: Repository<ProductEntity>,
  ) {}

  getProducts(): ResultAsync<IProduct[], DomainError> {
    return ResultAsync.fromPromise(
      this.productRepository.find({ order: { name: 'ASC' } }),
      toDomainError,
    );
  }

  getProductById(id: IProduct['uuid']): ResultAsync<IProduct, DomainError> {
    return ResultAsync.fromPromise(
      this.productRepository.findOneBy({ uuid: id }),
      toDomainError,
    ).andThen((product) =>
      product ? okAsync(product) : errAsync(new ProductNotFoundError(id)),
    );
  }
}
