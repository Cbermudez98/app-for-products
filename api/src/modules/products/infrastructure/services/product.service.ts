import { Injectable } from '@nestjs/common';
import { faker } from '@faker-js/faker';

import { IProductPort } from '@modules/products/domain/port/product.port';
import { IProduct } from '@modules/products/domain/entity/product.entity';

@Injectable()
export class ProductService implements IProductPort {
  private products: IProduct[] = [];

  async getProducts(): Promise<IProduct[]> {
    const createProduct = (): IProduct => ({
      uuid: faker.string.uuid(),
      name: faker.commerce.productName(),
      description: faker.commerce.productDescription(),
      price: Number(faker.commerce.price({ min: 10, max: 500 })),
      stock: faker.number.int({ min: 10, max: 20 }),
      image: faker.image.url(),
    });

    if (!this.products.length) {
      this.products = faker.helpers.multiple(createProduct, {
        count: 10,
      });
    }

    return await Promise.resolve(this.products);
  }
}
