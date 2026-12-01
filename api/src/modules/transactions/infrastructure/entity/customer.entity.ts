import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { ICustomer } from '@modules/transactions/domain/entity/transaction.entity';

@Entity({ name: 'customers' })
export class CustomerEntity implements ICustomer {
  @PrimaryGeneratedColumn('uuid', {
    primaryKeyConstraintName: 'PK_customers',
  })
  uuid: string;

  @Column({ name: 'first_name', type: 'varchar', length: 100 })
  firstName: string;

  @Column({ name: 'last_name', type: 'varchar', length: 100 })
  lastName: string;

  @Column({ type: 'varchar', length: 255 })
  email: string;

  @Column({ type: 'varchar', length: 20 })
  phone: string;
}
