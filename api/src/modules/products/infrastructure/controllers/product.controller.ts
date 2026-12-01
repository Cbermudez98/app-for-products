import { Controller, Get, Inject } from '@nestjs/common';
import { CONSTANTS } from '@modules/core/application/constants/constants';
import { type IUseCasePort } from '@modules/core/application/ports/user-case.port';
import { IProduct } from '@modules/products/domain/entity/product.entity';

@Controller('products')
export class ProductController {
  constructor(
    @Inject(CONSTANTS.GET_PRODUCT_USE_CASE)
    private readonly getProductUseCase: IUseCasePort<null, IProduct[]>,
  ) {}

  @Get()
  async getProducts() {
    return this.getProductUseCase.execute();
  }
}
