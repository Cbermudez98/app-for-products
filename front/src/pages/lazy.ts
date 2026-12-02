import { lazy } from "react";

export const ProductDetail = lazy(() =>
  import("./productDetails/Index").then((module) => ({
    default: module.ProductDetail,
  })),
);

export const Transactions = lazy(() =>
  import("./transactions/Index").then((module) => ({
    default: module.Transactions,
  })),
);

export const TransactionResult = lazy(() =>
  import("./transactionResult/Index").then((module) => ({
    default: module.TransactionResult,
  })),
);
