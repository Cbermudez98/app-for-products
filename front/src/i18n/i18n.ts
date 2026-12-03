import { createContext } from "react";
import { en, es, type MessageKey, type Messages } from "./messages";

export type Language = "es" | "en";
export type Params = Record<string, string | number>;

export const LANGUAGES: readonly Language[] = ["es", "en"];
export const FALLBACK_LANGUAGE: Language = "en";

const MESSAGES: Record<Language, Messages> = { es, en };
const LOCALES: Record<Language, string> = { es: "es-CO", en: "en-US" };

export interface II18n {
  language: Language;
  locale: string;
  t: (key: MessageKey, params?: Params) => string;
}

export const isLanguage = (value: unknown): value is Language =>
  LANGUAGES.includes(value as Language);

export const detectLanguage = (preferred: readonly string[]): Language =>
  preferred.map((tag) => tag.split("-")[0].toLowerCase()).find(isLanguage) ??
  FALLBACK_LANGUAGE;

export const createI18n = (language: Language): II18n => {
  const messages = MESSAGES[language];
  return {
    language,
    locale: LOCALES[language],
    t: (key, params) =>
      messages[key].replace(/\{(\w+)\}/g, (match, name: string) =>
        params && name in params ? String(params[name]) : match,
      ),
  };
};

export const I18nContext = createContext<II18n>(createI18n("es"));
