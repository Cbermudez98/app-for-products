import { ApiProperty } from '@nestjs/swagger';
import { type DeliveryStatus } from '@modules/deliveries/domain/entity/delivery.entity';
import { DELIVERY_STATUSES } from '@modules/deliveries/infrastructure/dto/delivery-response.dto';
import { type PaymentStatus } from '@modules/payments/domain/entity/payment.entity';
import {
  IFees,
  ITransaction,
} from '@modules/transactions/domain/entity/transaction.entity';

export const PAYMENT_STATUSES: PaymentStatus[] = [
  'PENDING',
  'APPROVED',
  'DECLINED',
  'VOIDED',
  'ERROR',
];

export class FeesResponseDto implements IFees {
  @ApiProperty({ example: 300000 })
  baseFeeInCents: number;

  @ApiProperty({ example: 1000000 })
  deliveryFeeInCents: number;
}

export class TransactionResponseDto
  extends FeesResponseDto
  implements ITransaction
{
  @ApiProperty({ format: 'uuid' })
  uuid: string;

  @ApiProperty({ format: 'uuid' })
  productUuid: string;

  @ApiProperty({ enum: PAYMENT_STATUSES })
  status: PaymentStatus;

  @ApiProperty({ enum: DELIVERY_STATUSES })
  deliveryStatus: DeliveryStatus;

  @ApiProperty({ type: String, nullable: true })
  gatewayId: string | null;

  @ApiProperty({ example: 289900 })
  productAmountInCents: number;

  @ApiProperty({ example: 1589900 })
  totalInCents: number;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt: Date;
}
