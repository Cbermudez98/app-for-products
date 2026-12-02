import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { ICustomer } from "../interfaces/customer.interface";

const initialState: ICustomer = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  address: "",
  department: "",
  city: "",
};

export const customerSlice = createSlice({
  name: "customer",
  initialState,
  reducers: {
    setCustomer: (_state, action: PayloadAction<ICustomer>) => action.payload,
    clearCustomer: () => initialState,
  },
});

export const { setCustomer, clearCustomer } = customerSlice.actions;
