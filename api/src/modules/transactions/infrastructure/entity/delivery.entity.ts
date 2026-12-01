import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { ProductEntity } from '@modules/products/infrastructure/entity/product.entity';
import {
  type DeliveryStatus,
  IDelivery,
} from '@modules/transactions/domain/entity/transaction.entity';
import { TransactionEntity } from './transaction.entity';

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

  // Producto asignado al cliente cuando se aprueba el pago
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
}
