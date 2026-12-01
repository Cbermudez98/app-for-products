import { IProduct } from '../entity/product.entity';

export interface IProductPort {
  getProducts(): Promise<IProduct[]>;
  getProductById(id: IProduct['uuid']): Promise<IProduct>;
}
