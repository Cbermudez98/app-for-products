import {
  IAcceptance,
  ICharge,
  IEncryptionKey,
  IPayment,
} from '../entity/payment.entity';

export interface IPaymentGatewayPort {
  getAcceptance(): Promise<IAcceptance>;
  getEncryptionKey(): Promise<IEncryptionKey>;
  createPayment(charge: ICharge): Promise<IPayment>;
  getPayment(id: IPayment['id']): Promise<IPayment>;
  findByReference(reference: string): Promise<IPayment | null>;
}
