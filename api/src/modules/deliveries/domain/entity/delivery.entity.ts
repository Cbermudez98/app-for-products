export type DeliveryStatus =
  | 'PENDING'
  | 'ASSIGNED'
  | 'PICKED_UP'
  | 'IN_TRANSIT'
  | 'DELIVERED'
  | 'FAILED'
  | 'CANCELLED'
  | 'OUT_OF_STOCK';

export type ShipmentStatus = Extract<
  DeliveryStatus,
  'ASSIGNED' | 'PICKED_UP' | 'IN_TRANSIT' | 'DELIVERED'
>;

export const NEXT_SHIPMENT_STATUS: Partial<
  Record<DeliveryStatus, ShipmentStatus>
> = {
  ASSIGNED: 'PICKED_UP',
  PICKED_UP: 'IN_TRANSIT',
  IN_TRANSIT: 'DELIVERED',
};

export interface IDelivery {
  address: string;
  department: string;
  city: string;
}

export interface ICarrier {
  company: string;
  trackingNumber: string;
  driverName: string;
  vehiclePlate: string;
  estimatedDeliveryAt: Date;
}

export interface IDeliveryEvent {
  status: DeliveryStatus;
  occurredAt: Date;
}

export interface IDeliveryDetail extends IDelivery {
  transactionUuid: string;
  productUuid: string | null;
  status: DeliveryStatus;
  carrier: ICarrier | null;
  events: IDeliveryEvent[];
}

export interface IShipmentStep {
  transactionUuid: string;
  from: ShipmentStatus;
  to: ShipmentStatus;
}

export interface IShipmentCandidate {
  transactionUuid: string;
  deliveryStatus: DeliveryStatus;
}
