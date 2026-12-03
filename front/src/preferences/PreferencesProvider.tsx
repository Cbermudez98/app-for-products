import { useEffect, useMemo, type ReactNode } from "react";
import { createI18n, I18nContext } from "../i18n/i18n";
import { useResolvedLanguage, useResolvedTheme } from "./usePreferences";

export const PreferencesProvider = ({ children }: { children: ReactNode }) => {
  const theme = useResolvedTheme();
  const language = useResolvedLanguage();
  const i18n = useMemo(() => createI18n(language), [language]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = i18n.t("app.title");
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", i18n.t("app.description"));
  }, [language, i18n]);

  return <I18nContext value={i18n}>{children}</I18nContext>;
};
