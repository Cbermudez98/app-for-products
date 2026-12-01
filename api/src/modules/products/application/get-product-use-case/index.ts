import { IUseCasePort } from '@modules/core/application/ports/user-case.port';
import { IProduct } from '@modules/products/domain/entity/product.entity';
import { IProductPort } from '@modules/products/domain/port/product.port';

export class GetProductUseCase implements IUseCasePort<undefined, IProduct[]> {
  constructor(private readonly productPort: IProductPort) {}
  async execute(): Promise<IProduct[]> {
    const products = await this.productPort.getProducts();
    return products;
  }
}
