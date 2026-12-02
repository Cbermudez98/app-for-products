import type { ICustomer } from "../interfaces/customer.interface";
import type {
  IAcceptance,
  IFees,
  ITransaction,
} from "../interfaces/payment.interface";
import type { IProduct } from "../interfaces/products.interface";

export const PRODUCT_UUID = "7d3f1a60-0000-4000-8000-000000000001";
export const TRANSACTION_UUID = "bd0ce874-8d79-4fdd-867d-a56e8fc40c45";

export const product: IProduct = {
  uuid: PRODUCT_UUID,
  name: "Audífonos",
  description: "Inalámbricos con cancelación de ruido",
  price: 2899,
  stock: 5,
  available: 4,
  image: "https://images.test/headphones.png",
};

export const fees: IFees = {
  baseFeeInCents: 300000,
  deliveryFeeInCents: 1000000,
};

export const transaction: ITransaction = {
  uuid: TRANSACTION_UUID,
  productUuid: PRODUCT_UUID,
  status: "PENDING",
  deliveryStatus: "PENDING",
  productAmountInCents: 289900,
  baseFeeInCents: 300000,
  deliveryFeeInCents: 1000000,
  totalInCents: 1589900,
  createdAt: "2026-12-01T15:00:00.000Z",
};

export const acceptance: IAcceptance = {
  terms: { token: "terms-token", url: "https://terms.test" },
  personalData: { token: "data-token", url: "https://data.test" },
};

export const customer: ICustomer = {
  firstName: "Ana",
  lastName: "Prueba",
  email: "test@example.com",
  phone: "3000000000",
  address: "Calle 1 # 2-3",
  department: "Antioquia",
  city: "Medellín",
};
