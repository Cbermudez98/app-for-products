import type { ICustomer } from "./customer.interface";

export type PaymentStatus =
  "PENDING" | "APPROVED" | "DECLINED" | "VOIDED" | "ERROR";

export type DeliveryStatus =
  | "PENDING"
  | "ASSIGNED"
  | "PICKED_UP"
  | "IN_TRANSIT"
  | "DELIVERED"
  | "FAILED"
  | "CANCELLED"
  | "OUT_OF_STOCK";

export interface IFees {
  baseFeeInCents: number;
  deliveryFeeInCents: number;
}

export interface ITransaction extends IFees {
  uuid: string;
  productUuid: string;
  status: PaymentStatus;
  deliveryStatus: DeliveryStatus;
  productAmountInCents: number;
  totalInCents: number;
  createdAt: string;
}

export interface IContract {
  token: string;
  url: string;
}

export interface IAcceptance {
  terms: IContract;
  personalData: IContract;
}

export interface IEncryptionKey {
  publicKey: string;
}

export interface ICreateTransaction {
  uuid: string;
  productUuid: string;
  cardToken: string;
  termsToken: string;
  personalDataToken: string;
  customer: Pick<ICustomer, "firstName" | "lastName" | "email" | "phone">;
  delivery: Pick<ICustomer, "address" | "department" | "city">;
}

export interface ICard {
  number: string;
  cvc: string;
  exp_month: string;
  exp_year: string;
  card_holder: string;
}
