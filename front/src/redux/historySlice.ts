import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { loadHistory, MAX_HISTORY } from "../utils/storage/history";

export const historySlice = createSlice({
  name: "history",
  initialState: loadHistory,
  reducers: {
    addTransaction: (state, action: PayloadAction<string>) =>
      [
        action.payload,
        ...state.filter((uuid) => uuid !== action.payload),
      ].slice(0, MAX_HISTORY),
    removeTransaction: (state, action: PayloadAction<string>) =>
      state.filter((uuid) => uuid !== action.payload),
  },
});

export const { addTransaction, removeTransaction } = historySlice.actions;
