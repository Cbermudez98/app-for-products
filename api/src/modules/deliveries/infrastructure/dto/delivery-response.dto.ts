import { ApiProperty } from '@nestjs/swagger';
import {
  type DeliveryStatus,
  IDeliveryDetail,
} from '@modules/deliveries/domain/entity/delivery.entity';

export const DELIVERY_STATUSES: DeliveryStatus[] = [
  'PENDING',
  'ASSIGNED',
  'CANCELLED',
  'OUT_OF_STOCK',
];

export class DeliveryResponseDto implements IDeliveryDetail {
  @ApiProperty({ format: 'uuid' })
  transactionUuid: string;

  @ApiProperty({
    type: String,
    format: 'uuid',
    nullable: true,
    description: 'Product assigned once the payment is approved',
  })
  productUuid: string | null;

  @ApiProperty({ enum: DELIVERY_STATUSES })
  status: DeliveryStatus;

  @ApiProperty({ example: 'Calle 1 # 2-3' })
  address: string;

  @ApiProperty({ example: 'Antioquia' })
  department: string;

  @ApiProperty({ example: 'Medellín' })
  city: string;
}
