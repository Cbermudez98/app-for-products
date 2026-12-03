import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ProductEntity } from '@modules/products/infrastructure/entity/product.entity';
import {
  type DeliveryStatus,
  IDelivery,
} from '@modules/deliveries/domain/entity/delivery.entity';
import { TransactionEntity } from '@modules/transactions/infrastructure/entity/transaction.entity';
import { DeliveryEventEntity } from './delivery-event.entity';

@Entity({ name: 'deliveries' })
export class DeliveryEntity implements IDelivery {
  @PrimaryGeneratedColumn('uuid', {
    primaryKeyConstraintName: 'PK_deliveries',
  })
  uuid: string;

  @Column({ name: 'transaction_uuid', type: 'uuid' })
  transactionUuid: string;

  @OneToOne(() => TransactionEntity, (transaction) => transaction.delivery)
  @JoinColumn({
    name: 'transaction_uuid',
    foreignKeyConstraintName: 'FK_deliveries_transaction',
  })
  transaction: TransactionEntity;

  @Column({ name: 'product_uuid', type: 'uuid', nullable: true })
  productUuid: string | null;

  @ManyToOne(() => ProductEntity)
  @JoinColumn({
    name: 'product_uuid',
    foreignKeyConstraintName: 'FK_deliveries_product',
  })
  product: ProductEntity | null;

  @Column({ type: 'varchar', length: 255 })
  address: string;

  @Column({ type: 'varchar', length: 100 })
  department: string;

  @Column({ type: 'varchar', length: 100 })
  city: string;

  @Column({ type: 'varchar', length: 20, default: 'PENDING' })
  status: DeliveryStatus;

  @Column({
    name: 'carrier_company',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  carrierCompany: string | null;

  @Column({
    name: 'tracking_number',
    type: 'varchar',
    length: 30,
    nullable: true,
  })
  trackingNumber: string | null;

  @Column({ name: 'driver_name', type: 'varchar', length: 100, nullable: true })
  driverName: string | null;

  @Column({
    name: 'vehicle_plate',
    type: 'varchar',
    length: 10,
    nullable: true,
  })
  vehiclePlate: string | null;

  @Column({
    name: 'estimated_delivery_at',
    type: 'timestamptz',
    nullable: true,
  })
  estimatedDeliveryAt: Date | null;

  @OneToMany(() => DeliveryEventEntity, (event) => event.delivery)
  events: DeliveryEventEntity[];

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
