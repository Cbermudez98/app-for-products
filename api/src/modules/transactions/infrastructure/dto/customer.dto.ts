import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, Matches } from 'class-validator';
import { IsText } from '@modules/shared/infrastructure/decorators/is-text.decorator';
import { ICustomer } from '@modules/customers/domain/entity/customer.entity';

export class CustomerDto implements ICustomer {
  @ApiProperty({ maxLength: 100, example: 'Ana' })
  @IsText(100)
  firstName: string;

  @ApiProperty({ maxLength: 100, example: 'Prueba' })
  @IsText(100)
  lastName: string;

  @ApiProperty({ format: 'email', maxLength: 255 })
  @IsText(255)
  @IsEmail()
  email: string;

  @ApiProperty({ pattern: '^\\d{10}$', example: '3001234567' })
  @Matches(/^\d{10}$/, { message: 'phone must have 10 digits' })
  phone: string;
}
