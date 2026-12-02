import { configureStore } from "@reduxjs/toolkit";
import { apiSlice } from "./apiSlice";
import { checkoutSlice } from "./checkoutSlice";
import { historySlice } from "./historySlice";
import { toastSlice } from "./toastSlice";
import { customerSlice } from "./customerSlice";
import { saveHistory } from "../utils/storage/history";
import {
  clearProgress,
  loadProgress,
  saveProgress,
} from "../utils/storage/progress";

const progress = loadProgress();

export const storeProduct = configureStore({
  reducer: {
    [apiSlice.reducerPath]: apiSlice.reducer,
    [customerSlice.name]: customerSlice.reducer,
    [checkoutSlice.name]: checkoutSlice.reducer,
    [toastSlice.name]: toastSlice.reducer,
    [historySlice.name]: historySlice.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(apiSlice.middleware),
  preloadedState: progress
    ? {
        customer: progress.customer,
        checkout: {
          ...progress.checkout,
          isRestored: progress.checkout.productUuid !== null,
        },
      }
    : undefined,
});

const persistProgress = ({
  customer,
  checkout,
}: ReturnType<typeof storeProduct.getState>) => {
  const { productUuid, transactionUuid } = checkout;
  const isEmpty =
    !productUuid &&
    !transactionUuid &&
    Object.values(customer).every((value) => !value);
  if (isEmpty) return clearProgress();
  return saveProgress({ customer, checkout: { productUuid, transactionUuid } });
};

let saved = storeProduct.getState();
storeProduct.subscribe(() => {
  const state = storeProduct.getState();
  if (state.history !== saved.history) saveHistory(state.history);
  if (state.customer !== saved.customer || state.checkout !== saved.checkout)
    persistProgress(state);
  saved = state;
});

export type RootState = ReturnType<typeof storeProduct.getState>;
