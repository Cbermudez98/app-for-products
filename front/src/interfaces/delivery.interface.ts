import type { DeliveryStatus } from "./payment.interface";

export interface ICarrier {
  company: string;
  trackingNumber: string;
  driverName: string;
  vehiclePlate: string;
  estimatedDeliveryAt: string;
}

export interface IDeliveryEvent {
  status: DeliveryStatus;
  occurredAt: string;
}

export interface IDeliveryDetail {
  transactionUuid: string;
  productUuid: string | null;
  status: DeliveryStatus;
  address: string;
  department: string;
  city: string;
  carrier: ICarrier | null;
  events: IDeliveryEvent[];
}

export interface IBuyer {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
}
