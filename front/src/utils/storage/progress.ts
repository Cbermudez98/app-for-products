import type { IProgress } from "../../interfaces/checkout.interface";
import type { ICustomer } from "../../interfaces/customer.interface";

const KEY = "checkout-progress";
const EXPIRES_MS = 30 * 60 * 1000;

const CUSTOMER_FIELDS: (keyof ICustomer)[] = [
  "firstName",
  "lastName",
  "email",
  "phone",
  "address",
  "department",
  "city",
];

const toText = (value: unknown) => (typeof value === "string" ? value : "");

export const clearProgress = (): boolean => {
  try {
    localStorage.removeItem(KEY);
    return true;
  } catch {
    return false;
  }
};

export const saveProgress = ({ customer, checkout }: IProgress): boolean => {
  try {
    localStorage.setItem(
      KEY,
      JSON.stringify({ customer, checkout, savedAt: Date.now() }),
    );
    return true;
  } catch {
    return false;
  }
};

export const loadProgress = (): IProgress | null => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (!saved) return null;
    if (!(Date.now() - saved.savedAt < EXPIRES_MS)) {
      clearProgress();
      return null;
    }
    return {
      customer: Object.fromEntries(
        CUSTOMER_FIELDS.map((field) => [field, toText(saved.customer[field])]),
      ) as unknown as ICustomer,
      checkout: {
        productUuid: toText(saved.checkout.productUuid) || null,
        transactionUuid: toText(saved.checkout.transactionUuid) || null,
      },
    };
  } catch {
    clearProgress();
    return null;
  }
};
