import { useSyncExternalStore } from "react";
import { useSelector } from "react-redux";
import { detectLanguage, type Language } from "../i18n/i18n";
import type { RootState } from "../redux/store";
import type { Theme } from "../utils/storage/preferences";

const DARK_QUERY = "(prefers-color-scheme: dark)";

const subscribeToTheme = (onChange: () => void) => {
  const query = window.matchMedia(DARK_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

const getSystemTheme = (): Theme =>
  window.matchMedia(DARK_QUERY).matches ? "dark" : "light";

const subscribeToLanguage = (onChange: () => void) => {
  window.addEventListener("languagechange", onChange);
  return () => window.removeEventListener("languagechange", onChange);
};

const getDeviceLanguage = (): Language => detectLanguage(navigator.languages);

export const useResolvedTheme = (): Theme => {
  const chosen = useSelector((state: RootState) => state.preferences.theme);
  const system = useSyncExternalStore(subscribeToTheme, getSystemTheme);
  return chosen ?? system;
};

export const useResolvedLanguage = (): Language => {
  const chosen = useSelector((state: RootState) => state.preferences.language);
  const device = useSyncExternalStore(subscribeToLanguage, getDeviceLanguage);
  return chosen ?? device;
};
