import { IsText } from '@modules/shared/infrastructure/decorators/is-text.decorator';
import { IDelivery } from '@modules/transactions/domain/entity/transaction.entity';

export class DeliveryDto implements IDelivery {
  @IsText(255)
  address: string;

  @IsText(100)
  department: string;

  @IsText(100)
  city: string;
}
