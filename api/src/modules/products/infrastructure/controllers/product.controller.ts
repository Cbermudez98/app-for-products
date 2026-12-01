import { Controller, Get, Inject, Param } from '@nestjs/common';
import { CONSTANTS } from '@modules/core/application/constants/constants';
import { type IUseCasePort } from '@modules/core/application/ports/user-case.port';
import { IProduct } from '@modules/products/domain/entity/product.entity';

@Controller('products')
export class ProductController {
  constructor(
    @Inject(CONSTANTS.GET_PRODUCT_USE_CASE)
    private readonly getProductUseCase: IUseCasePort<null, IProduct[]>,
    @Inject(CONSTANTS.GET_PRODUCT_BY_ID_USE_CASE)
    private readonly getProductByIdUseCase: IUseCasePort<
      IProduct['uuid'],
      IProduct
    >,
  ) {}

  @Get()
  async getProducts() {
    return this.getProductUseCase.execute();
  }

  @Get('/:id')
  async getProduct(@Param('id') id: string) {
    return this.getProductByIdUseCase.execute(id);
  }
}
