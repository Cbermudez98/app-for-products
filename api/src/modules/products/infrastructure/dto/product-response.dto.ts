import { ApiProperty } from '@nestjs/swagger';
import { IAvailableProduct } from '@modules/products/domain/entity/available-product.entity';

export class ProductResponseDto implements IAvailableProduct {
  @ApiProperty({ format: 'uuid' })
  uuid: string;

  @ApiProperty({ example: 'Audífonos' })
  name: string;

  @ApiProperty()
  description: string;

  @ApiProperty({ description: 'Price in pesos', example: 2899 })
  price: number;

  @ApiProperty({ description: 'Units in the warehouse', example: 5 })
  stock: number;

  @ApiProperty({
    description: 'Units without a pending payment',
    example: 4,
  })
  available: number;

  @ApiProperty({ format: 'uri' })
  image: string;
}
