import { IsText } from '@modules/shared/infrastructure/decorators/is-text.decorator';
import { IDelivery } from '@modules/deliveries/domain/entity/delivery.entity';

export class DeliveryDto implements IDelivery {
  @IsText(255)
  address: string;

  @IsText(100)
  department: string;

  @IsText(100)
  city: string;
}
