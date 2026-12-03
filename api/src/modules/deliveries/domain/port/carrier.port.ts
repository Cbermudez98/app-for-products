import { ICarrier } from '../entity/delivery.entity';

export interface ICarrierPort {
  assign(): ICarrier;
}
