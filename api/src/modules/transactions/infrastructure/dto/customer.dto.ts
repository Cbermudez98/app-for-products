import { IsEmail, Matches } from 'class-validator';
import { IsText } from '@modules/shared/infrastructure/decorators/is-text.decorator';
import { ICustomer } from '@modules/transactions/domain/entity/transaction.entity';

export class CustomerDto implements ICustomer {
  @IsText(100)
  firstName: string;

  @IsText(100)
  lastName: string;

  @IsText(255)
  @IsEmail()
  email: string;

  @Matches(/^\d{10}$/, { message: 'phone must have 10 digits' })
  phone: string;
}
