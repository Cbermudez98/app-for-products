import type {
  ITransaction,
  PaymentStatus,
} from "../../interfaces/payment.interface";
import type { MessageKey } from "../../i18n/messages";

export interface IPaymentResult {
  title: MessageKey;
  message: MessageKey;
  variant: "info" | "error";
  toast: MessageKey;
}

type FinalStatus = Exclude<PaymentStatus, "PENDING">;

const VARIANTS: Record<FinalStatus, IPaymentResult["variant"]> = {
  APPROVED: "info",
  DECLINED: "error",
  VOIDED: "info",
  ERROR: "error",
};

const resultFor = (status: FinalStatus): IPaymentResult => ({
  title: `payment.${status}.title`,
  message: `payment.${status}.message`,
  variant: VARIANTS[status],
  toast: `payment.${status}.toast`,
});

export const getPaymentResult = ({
  status,
  deliveryStatus,
}: ITransaction): IPaymentResult | null => {
  if (status === "PENDING") return null;
  if (deliveryStatus === "OUT_OF_STOCK")
    return { ...resultFor("APPROVED"), message: "payment.outOfStock" };
  return resultFor(status);
};

export const isNotFoundError = (error: unknown) =>
  typeof error === "object" &&
  error !== null &&
  "status" in error &&
  error.status === 404;
