import { IUseCasePort } from '@modules/core/application/ports/user-case.port';
import { IProduct } from '@modules/products/domain/entity/product.entity';
import { IProductPort } from '@modules/products/domain/port/product.port';

export class GetProductByIdUseCase implements IUseCasePort<
  IProduct['uuid'],
  IProduct
> {
  constructor(private readonly productService: IProductPort) {}

  execute(uuid: IProduct['uuid']): Promise<IProduct> {
    return this.productService.getProductById(uuid);
  }
}
