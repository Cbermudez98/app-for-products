import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { type DeliveryStatus } from '@modules/deliveries/domain/entity/delivery.entity';
import { DeliveryEntity } from './delivery.entity';

@Entity({ name: 'delivery_events' })
export class DeliveryEventEntity {
  @PrimaryGeneratedColumn('uuid', {
    primaryKeyConstraintName: 'PK_delivery_events',
  })
  uuid: string;

  @Column({ name: 'delivery_uuid', type: 'uuid' })
  deliveryUuid: string;

  @ManyToOne(() => DeliveryEntity, (delivery) => delivery.events, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({
    name: 'delivery_uuid',
    foreignKeyConstraintName: 'FK_delivery_events_delivery',
  })
  delivery: DeliveryEntity;

  @Column({ type: 'varchar', length: 20 })
  status: DeliveryStatus;

  @CreateDateColumn({ name: 'occurred_at', type: 'timestamptz' })
  occurredAt: Date;
}
