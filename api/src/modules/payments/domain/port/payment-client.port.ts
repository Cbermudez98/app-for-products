import { IPaymentRequest, ISignature } from '../entity/payment-client.entity';

export interface IPaymentClientPort {
  request<T>(request: IPaymentRequest): Promise<T>;
  sign(data: ISignature): string;
}
