import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';
import { type PaymentStatus } from '@modules/payments/domain/entity/payment.entity';
import { ProductEntity } from '@modules/products/infrastructure/entity/product.entity';
import { CustomerEntity } from '@modules/customers/infrastructure/entity/customer.entity';
import { DeliveryEntity } from '@modules/deliveries/infrastructure/entity/delivery.entity';

// Postgres devuelve bigint como texto
const centsTransformer = {
  to: (value: number): number => value,
  from: (value: string): number => Number(value),
};

@Entity({ name: 'transactions' })
@Index('IDX_transactions_product_status', ['productUuid', 'status'])
export class TransactionEntity {
  @PrimaryColumn('uuid', { primaryKeyConstraintName: 'PK_transactions' })
  uuid: string;

  @Column({ name: 'product_uuid', type: 'uuid' })
  productUuid: string;

  @ManyToOne(() => ProductEntity)
  @JoinColumn({
    name: 'product_uuid',
    foreignKeyConstraintName: 'FK_transactions_product',
  })
  product: ProductEntity;

  @Column({ name: 'customer_uuid', type: 'uuid' })
  customerUuid: string;

  @ManyToOne(() => CustomerEntity)
  @JoinColumn({
    name: 'customer_uuid',
    foreignKeyConstraintName: 'FK_transactions_customer',
  })
  customer: CustomerEntity;

  @OneToOne(() => DeliveryEntity, (delivery) => delivery.transaction)
  delivery: DeliveryEntity;

  @Column({ type: 'varchar', length: 20, default: 'PENDING' })
  status: PaymentStatus;

  @Column({ name: 'gateway_id', type: 'varchar', length: 100, nullable: true })
  gatewayId: string | null;

  @Column({
    name: 'product_amount_in_cents',
    type: 'bigint',
    transformer: centsTransformer,
  })
  productAmountInCents: number;

  @Column({
    name: 'base_fee_in_cents',
    type: 'bigint',
    transformer: centsTransformer,
  })
  baseFeeInCents: number;

  @Column({
    name: 'delivery_fee_in_cents',
    type: 'bigint',
    transformer: centsTransformer,
  })
  deliveryFeeInCents: number;

  @Column({
    name: 'total_in_cents',
    type: 'bigint',
    transformer: centsTransformer,
  })
  totalInCents: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
