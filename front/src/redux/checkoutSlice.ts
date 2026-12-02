import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { ICheckout } from "../interfaces/checkout.interface";

const initialState: ICheckout = {
  productUuid: null,
  transactionUuid: null,
  isRestored: false,
};

export const checkoutSlice = createSlice({
  name: "checkout",
  initialState,
  reducers: {
    openCheckout: (_state, action: PayloadAction<string>) => ({
      ...initialState,
      productUuid: action.payload,
    }),
    closeCheckout: () => initialState,
    startPayment: (state, action: PayloadAction<string>) => {
      state.transactionUuid = action.payload;
    },
    cancelPayment: (state) => {
      state.transactionUuid = null;
    },
  },
});

export const { openCheckout, closeCheckout, startPayment, cancelPayment } =
  checkoutSlice.actions;
