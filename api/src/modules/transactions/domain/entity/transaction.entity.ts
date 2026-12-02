import { ICustomer } from '@modules/customers/domain/entity/customer.entity';
import {
  DeliveryStatus,
  IDelivery,
} from '@modules/deliveries/domain/entity/delivery.entity';
import { PaymentStatus } from '@modules/payments/domain/entity/payment.entity';

export interface IFees {
  baseFeeInCents: number;
  deliveryFeeInCents: number;
}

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
