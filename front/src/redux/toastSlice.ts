import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type ToastVariant = "info" | "success" | "error";

export interface IToastLink {
  label: string;
  to: string;
}

export interface IToast {
  id: number;
  message: string;
  variant: ToastVariant;
  isPersistent: boolean;
  link?: IToastLink;
}

type ToastPayload = Omit<IToast, "id" | "isPersistent"> &
  Partial<Pick<IToast, "isPersistent">>;

const initialState: { current: IToast | null; nextId: number } = {
  current: null,
  nextId: 1,
};

export const toastSlice = createSlice({
  name: "toast",
  initialState,
  reducers: {
    showToast: (state, action: PayloadAction<ToastPayload>) => {
      state.current = {
        isPersistent: false,
        ...action.payload,
        id: state.nextId,
      };
      state.nextId += 1;
    },
    hideToast: (state, action: PayloadAction<number | undefined>) => {
      if (action.payload === undefined || state.current?.id === action.payload)
        state.current = null;
    },
  },
});

export const { showToast, hideToast } = toastSlice.actions;
