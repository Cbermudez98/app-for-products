import { Module } from '@nestjs/common';
import { ProductService } from './services/product.service';
import { ProductController } from './controllers/product.controller';
import { CONSTANTS } from '@modules/core/application/constants/constants';
import { IProductPort } from '../domain/port/product.port';
import { GetProductUseCase } from '../application/get-product-use-case';

@Module({
  providers: [
    {
      provide: CONSTANTS.PRODUCT_PORT,
      useClass: ProductService,
    },
    {
      provide: CONSTANTS.GET_PRODUCT_USE_CASE,
      useFactory: (productService: IProductPort) =>
        new GetProductUseCase(productService),
      inject: [CONSTANTS.PRODUCT_PORT],
    },
  ],
  controllers: [ProductController],
})
export class ProductsModule {}
