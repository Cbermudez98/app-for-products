import { isLanguage, type Language } from "../../i18n/i18n";

export type Theme = "light" | "dark";

export interface IPreferences {
  theme: Theme | null;
  language: Language | null;
}

const KEY = "preferences";

const isTheme = (value: unknown): value is Theme =>
  value === "light" || value === "dark";

export const loadPreferences = (): IPreferences => {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    const { theme, language } = (saved ?? {}) as Record<string, unknown>;
    return {
      theme: isTheme(theme) ? theme : null,
      language: isLanguage(language) ? language : null,
    };
  } catch {
    return { theme: null, language: null };
  }
};

export const savePreferences = (preferences: IPreferences): boolean => {
  try {
    localStorage.setItem(KEY, JSON.stringify(preferences));
    return true;
  } catch {
    return false;
  }
};
