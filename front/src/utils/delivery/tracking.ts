import type { DeliveryStatus } from "../../interfaces/payment.interface";

export const TRACKING_STEPS: DeliveryStatus[] = [
  "ASSIGNED",
  "PICKED_UP",
  "IN_TRANSIT",
  "DELIVERED",
];

export const isTracked = (status: DeliveryStatus) =>
  TRACKING_STEPS.includes(status);

export const isShipping = (status: DeliveryStatus) =>
  isTracked(status) && status !== "DELIVERED";
