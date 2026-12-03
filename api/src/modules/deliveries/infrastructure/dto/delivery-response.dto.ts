import { ApiProperty } from '@nestjs/swagger';
import {
  type DeliveryStatus,
  ICarrier,
  IDeliveryDetail,
  IDeliveryEvent,
} from '@modules/deliveries/domain/entity/delivery.entity';

export const DELIVERY_STATUSES: DeliveryStatus[] = [
  'PENDING',
  'ASSIGNED',
  'PICKED_UP',
  'IN_TRANSIT',
  'DELIVERED',
  'FAILED',
  'CANCELLED',
  'OUT_OF_STOCK',
];

export class CarrierResponseDto implements ICarrier {
  @ApiProperty({ example: 'Envíos Rápidos' })
  company: string;

  @ApiProperty({ example: 'GU4815162342' })
  trackingNumber: string;

  @ApiProperty({ example: 'Laura Gómez' })
  driverName: string;

  @ApiProperty({ example: 'KTM482' })
  vehiclePlate: string;

  @ApiProperty({ type: String, format: 'date-time' })
  estimatedDeliveryAt: Date;
}

export class DeliveryEventResponseDto implements IDeliveryEvent {
  @ApiProperty({ enum: DELIVERY_STATUSES })
  status: DeliveryStatus;

  @ApiProperty({ type: String, format: 'date-time' })
  occurredAt: Date;
}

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

  @ApiProperty({
    type: CarrierResponseDto,
    nullable: true,
    description: 'Carrier that picked up the package',
  })
  carrier: CarrierResponseDto | null;

  @ApiProperty({
    type: DeliveryEventResponseDto,
    isArray: true,
    description: 'Status changes, oldest first',
  })
  events: DeliveryEventResponseDto[];
}
