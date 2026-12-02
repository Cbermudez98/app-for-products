import { IProduct } from './product.entity';
import { ReservedUnits } from '../port/stock-reservation.port';

export interface IAvailableProduct extends IProduct {
  available: number;
}

export const withAvailability = (
  product: IProduct,
  reserved: ReservedUnits,
): IAvailableProduct => ({
  ...product,
  available: Math.max(0, product.stock - (reserved[product.uuid] ?? 0)),
});
