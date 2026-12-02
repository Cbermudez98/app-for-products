import { Controller, Get, HttpStatus, Inject, Param } from '@nestjs/common';
import {
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { CONSTANTS } from '@modules/core/application/constants/constants';
import { type IUseCasePort } from '@modules/core/application/ports/user-case.port';
import { IAvailableProduct } from '@modules/products/domain/entity/available-product.entity';
import { IProduct } from '@modules/products/domain/entity/product.entity';
import { ApiProblems } from '@modules/shared/infrastructure/decorators/api-problems.decorator';
import { UuidPipe } from '@modules/shared/infrastructure/pipes/uuid.pipe';
import { ProductResponseDto } from '../dto/product-response.dto';

@ApiTags('products')
@Controller('products')
export class ProductController {
  constructor(
    @Inject(CONSTANTS.GET_PRODUCT_USE_CASE)
    private readonly getProductUseCase: IUseCasePort<null, IAvailableProduct[]>,
    @Inject(CONSTANTS.GET_PRODUCT_BY_ID_USE_CASE)
    private readonly getProductByIdUseCase: IUseCasePort<
      IProduct['uuid'],
      IAvailableProduct
    >,
  ) {}

  @Get()
  @ApiOperation({ summary: 'List the products with their available units' })
  @ApiOkResponse({ type: [ProductResponseDto] })
  @ApiProblems()
  getProducts() {
    return this.getProductUseCase.execute();
  }

  @Get('/:id')
  @ApiOperation({ summary: 'Get one product' })
  @ApiParam({ name: 'id', format: 'uuid', description: 'Product uuid' })
  @ApiOkResponse({ type: ProductResponseDto })
  @ApiProblems(HttpStatus.BAD_REQUEST, HttpStatus.NOT_FOUND)
  getProduct(@Param('id', UuidPipe) id: string) {
    return this.getProductByIdUseCase.execute(id);
  }
}
