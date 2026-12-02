import type {
  ITransaction,
  PaymentStatus,
} from "../../interfaces/payment.interface";

export interface IPaymentResult {
  title: string;
  message: string;
  variant: "info" | "error";
  toast: string;
}

const RESULTS: Record<Exclude<PaymentStatus, "PENDING">, IPaymentResult> = {
  APPROVED: {
    title: "¡Pago aprobado!",
    message: "Tu producto quedó asignado y va en camino.",
    variant: "info",
    toast: "Pago aprobado",
  },
  DECLINED: {
    title: "Pago rechazado",
    message: "Tu banco rechazó el pago. Intenta con otra tarjeta.",
    variant: "error",
    toast: "Pago rechazado",
  },
  VOIDED: {
    title: "Pago anulado",
    message: "El pago fue anulado.",
    variant: "info",
    toast: "Pago anulado",
  },
  ERROR: {
    title: "Error en el pago",
    message: "El pago no se pudo procesar. Inténtalo de nuevo.",
    variant: "error",
    toast: "El pago no se pudo procesar",
  },
};

export const getPaymentResult = ({
  status,
  deliveryStatus,
}: ITransaction): IPaymentResult | null => {
  if (status === "PENDING") return null;
  if (deliveryStatus === "OUT_OF_STOCK")
    return {
      ...RESULTS.APPROVED,
      message: "Recibimos tu pago, pero el producto se agotó. Contáctanos.",
    };
  return RESULTS[status];
};

export const isNotFoundError = (error: unknown) =>
  typeof error === "object" &&
  error !== null &&
  "status" in error &&
  error.status === 404;
