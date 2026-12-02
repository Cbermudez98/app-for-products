import type { DeliveryStatus } from "./payment.interface";

export interface IDeliveryDetail {
  transactionUuid: string;
  productUuid: string | null;
  status: DeliveryStatus;
  address: string;
  department: string;
  city: string;
}

export interface IBuyer {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
}
