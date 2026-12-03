import type { DeliveryStatus } from "../../interfaces/payment.interface";

export const TRACKING_STEPS: { status: DeliveryStatus; label: string }[] = [
  { status: "ASSIGNED", label: "Producto asignado" },
  { status: "PICKED_UP", label: "Recogido por la transportadora" },
  { status: "IN_TRANSIT", label: "En camino" },
  { status: "DELIVERED", label: "Entregado" },
];

export const isTracked = (status: DeliveryStatus) =>
  TRACKING_STEPS.some((step) => step.status === status);

export const isShipping = (status: DeliveryStatus) =>
  isTracked(status) && status !== "DELIVERED";
