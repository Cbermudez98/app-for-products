import { configureStore } from "@reduxjs/toolkit";
import { apiSlice } from "./apiSlice";
import { customerSlice } from "./customerSlice";

export const storeProduct = configureStore({
  reducer: {
    [apiSlice.reducerPath]: apiSlice.reducer,
    [customerSlice.name]: customerSlice.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(apiSlice.middleware),
});

export type RootState = ReturnType<typeof storeProduct.getState>;
