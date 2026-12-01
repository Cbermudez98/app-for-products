import { PaymentStatus } from '@modules/payments/domain/entity/payment.entity';

export type DeliveryStatus =
  'PENDING' | 'ASSIGNED' | 'CANCELLED' | 'OUT_OF_STOCK';

export interface ICustomer {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
}

export interface IDelivery {
  address: string;
  department: string;
  city: string;
}

export interface IFees {
  baseFeeInCents: number;
  deliveryFeeInCents: number;
}

// El uuid es el número de transacción y la referencia en la pasarela
export interface ITransaction extends IFees {
  uuid: string;
  productUuid: string;
  status: PaymentStatus;
  deliveryStatus: DeliveryStatus;
  gatewayId: string | null;
  productAmountInCents: number;
  totalInCents: number;
  createdAt: Date;
}

export interface INewTransaction extends IFees {
  uuid: string;
  productUuid: string;
  customer: ICustomer;
  delivery: IDelivery;
}

export interface ICreateTransaction {
  uuid: string;
  productUuid: string;
  cardToken: string;
  termsToken: string;
  personalDataToken: string;
  customer: ICustomer;
  delivery: IDelivery;
}

export interface ICreatedTransaction {
  transaction: ITransaction;
  isNew: boolean;
}

export type FinalStatus = Exclude<PaymentStatus, 'PENDING'>;
