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
    openCheckout: (state, action: PayloadAction<string>) => {
      state.productUuid = action.payload;
      state.isRestored = false;
    },
    closeCheckout: (state) => {
      state.productUuid = null;
      state.isRestored = false;
    },
    startPayment: (state, action: PayloadAction<string>) => {
      state.transactionUuid = action.payload;
    },
    finishPayment: (state) => {
      state.transactionUuid = null;
    },
  },
});

export const { openCheckout, closeCheckout, startPayment, finishPayment } =
  checkoutSlice.actions;
