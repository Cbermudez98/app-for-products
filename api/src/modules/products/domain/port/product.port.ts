import { IProduct } from '../entity/product.entity';

export interface IProductPort {
  getProducts(): Promise<IProduct[]>;
}
