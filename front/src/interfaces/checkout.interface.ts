import type { ICustomer } from "./customer.interface";

export interface ICheckout {
  productUuid: string | null;
  transactionUuid: string | null;
  isRestored: boolean;
}

export interface IProgress {
  customer: ICustomer;
  checkout: Omit<ICheckout, "isRestored">;
}
