import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductService } from './services/product.service';
import { ProductController } from './controllers/product.controller';
import { CONSTANTS } from '@modules/core/application/constants/constants';
import { IProductPort } from '../domain/port/product.port';
import { GetProductUseCase } from '../application/get-product-use-case';
import { ProductEntity } from './entity/product.entity';
import { GetProductByIdUseCase } from '../application/get-product-by-id-use-case';

@Module({
  imports: [TypeOrmModule.forFeature([ProductEntity])],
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
    {
      provide: CONSTANTS.GET_PRODUCT_BY_ID_USE_CASE,
      useFactory: (productService: IProductPort) =>
        new GetProductByIdUseCase(productService),
      inject: [CONSTANTS.PRODUCT_PORT],
    },
  ],
  controllers: [ProductController],
})
export class ProductsModule {}
