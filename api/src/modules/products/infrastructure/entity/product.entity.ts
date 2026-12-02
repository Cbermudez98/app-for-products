import { Check, Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { IProduct } from '@modules/products/domain/entity/product.entity';

const numericTransformer = {
  to: (value: number): number => value,
  from: (value: string | null): number | null =>
    value === null ? null : Number(value),
};

@Entity({ name: 'products' })
@Check('CHK_products_price', '"price" >= 0')
@Check('CHK_products_stock', '"stock" >= 0')
export class ProductEntity implements IProduct {
  @PrimaryGeneratedColumn('uuid', {
    primaryKeyConstraintName: 'PK_products',
  })
  uuid: string;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'text' })
  description: string;

  @Column({
    type: 'numeric',
    precision: 12,
    scale: 2,
    transformer: numericTransformer,
  })
  price: number;

  @Column({ type: 'integer', default: 0 })
  stock: number;

  @Column({ type: 'text' })
  image: string;
}
