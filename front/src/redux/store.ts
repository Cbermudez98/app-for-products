import { configureStore } from "@reduxjs/toolkit";
import { apiSlice } from "./apiSlice";
import { checkoutSlice } from "./checkoutSlice";
import { customerSlice } from "./customerSlice";
import { clearProgress, loadProgress, saveProgress } from "../utils/storage/progress";

const progress = loadProgress();

export const storeProduct = configureStore({
  reducer: {
    [apiSlice.reducerPath]: apiSlice.reducer,
    [customerSlice.name]: customerSlice.reducer,
    [checkoutSlice.name]: checkoutSlice.reducer,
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

let saved = storeProduct.getState();
storeProduct.subscribe(() => {
  const state = storeProduct.getState();
  if (
    state.customer === saved.customer &&
    state.checkout === saved.checkout
  )
    return;
  saved = state;
  const { productUuid, transactionUuid } = state.checkout;
  const isEmpty =
    !productUuid &&
    !transactionUuid &&
    Object.values(state.customer).every((value) => !value);
  if (isEmpty) return clearProgress();
  saveProgress({
    customer: state.customer,
    checkout: { productUuid, transactionUuid },
  });
});

export type RootState = ReturnType<typeof storeProduct.getState>;
