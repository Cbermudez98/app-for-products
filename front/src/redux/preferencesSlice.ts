import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Language } from "../i18n/i18n";
import { loadPreferences, type Theme } from "../utils/storage/preferences";

export const preferencesSlice = createSlice({
  name: "preferences",
  initialState: loadPreferences,
  reducers: {
    setTheme: (state, action: PayloadAction<Theme>) => {
      state.theme = action.payload;
    },
    setLanguage: (state, action: PayloadAction<Language>) => {
      state.language = action.payload;
    },
  },
});

export const { setTheme, setLanguage } = preferencesSlice.actions;
