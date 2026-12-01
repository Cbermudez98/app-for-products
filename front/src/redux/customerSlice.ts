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

// Solo en memoria: son datos personales, no se guardan en el navegador
export const customerSlice = createSlice({
  name: "customer",
  initialState,
  reducers: {
    setCustomer: (_state, action: PayloadAction<ICustomer>) => action.payload,
  },
});

export const { setCustomer } = customerSlice.actions;
