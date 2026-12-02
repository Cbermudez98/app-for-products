import { ApiProperty } from '@nestjs/swagger';
import { IsText } from '@modules/shared/infrastructure/decorators/is-text.decorator';
import { IDelivery } from '@modules/deliveries/domain/entity/delivery.entity';

export class DeliveryDto implements IDelivery {
  @ApiProperty({ maxLength: 255, example: 'Calle 1 # 2-3' })
  @IsText(255)
  address: string;

  @ApiProperty({ maxLength: 100, example: 'Antioquia' })
  @IsText(100)
  department: string;

  @ApiProperty({ maxLength: 100, example: 'Medellín' })
  @IsText(100)
  city: string;
}
