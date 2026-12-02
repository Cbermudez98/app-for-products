import { ApiProperty } from '@nestjs/swagger';
import { ICustomer } from '@modules/customers/domain/entity/customer.entity';

export class CustomerResponseDto implements ICustomer {
  @ApiProperty({ example: 'Ana' })
  firstName: string;

  @ApiProperty({ example: 'Prueba' })
  lastName: string;

  @ApiProperty({ description: 'Masked email', example: 'an***@example.com' })
  email: string;

  @ApiProperty({ description: 'Masked phone', example: '******4567' })
  phone: string;
}
