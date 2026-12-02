export type DeliveryStatus =
  'PENDING' | 'ASSIGNED' | 'CANCELLED' | 'OUT_OF_STOCK';

export interface IDelivery {
  address: string;
  department: string;
  city: string;
}

export interface IDeliveryDetail extends IDelivery {
  transactionUuid: string;
  productUuid: string | null;
  status: DeliveryStatus;
}
