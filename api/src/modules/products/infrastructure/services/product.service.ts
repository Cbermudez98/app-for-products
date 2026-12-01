import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { IProductPort } from '@modules/products/domain/port/product.port';
import { IProduct } from '@modules/products/domain/entity/product.entity';
import { ProductNotFoundError } from '@modules/products/domain/errors/product.errors';
import { ProductEntity } from '../entity/product.entity';

@Injectable()
export class ProductService implements IProductPort {
  constructor(
    @InjectRepository(ProductEntity)
    private readonly productRepository: Repository<ProductEntity>,
  ) {}

  async getProducts(): Promise<IProduct[]> {
    return this.productRepository.find({ order: { name: 'ASC' } });
  }

  async getProductById(id: IProduct['uuid']): Promise<IProduct> {
    const product = await this.productRepository.findOneBy({
      uuid: id,
    });
    if (!product) throw new ProductNotFoundError(id);
    return product;
  }
}
