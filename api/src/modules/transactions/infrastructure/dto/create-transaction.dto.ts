import { Type } from 'class-transformer';
import { IsObject, IsUUID, ValidateNested } from 'class-validator';
import { IsText } from '@modules/shared/infrastructure/decorators/is-text.decorator';
import { ICreateTransaction } from '@modules/transactions/domain/entity/transaction.entity';
import { CustomerDto } from './customer.dto';
import { DeliveryDto } from './delivery.dto';

const JWT_MAX_LENGTH = 4096;

export class CreateTransactionDto implements ICreateTransaction {
  @IsUUID()
  uuid: string;

  @IsUUID()
  productUuid: string;

  @IsText(255)
  cardToken: string;

  @IsText(JWT_MAX_LENGTH)
  termsToken: string;

  @IsText(JWT_MAX_LENGTH)
  personalDataToken: string;

  @IsObject()
  @ValidateNested()
  @Type(() => CustomerDto)
  customer: CustomerDto;

  @IsObject()
  @ValidateNested()
  @Type(() => DeliveryDto)
  delivery: DeliveryDto;
}
