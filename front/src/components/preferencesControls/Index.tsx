import { useDispatch } from "react-redux";
import { isLanguage, LANGUAGES } from "../../i18n/i18n";
import { useTranslation } from "../../i18n/useTranslation";
import { useResolvedTheme } from "../../preferences/usePreferences";
import { setLanguage, setTheme } from "../../redux/preferencesSlice";
import { IconButton } from "../iconButton/Index";
import "./preferencesControls.css";

const SunIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </svg>
);

const MoonIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
  </svg>
);

export const PreferencesControls = () => {
  const dispatch = useDispatch();
  const { t, language } = useTranslation();
  const isDark = useResolvedTheme() === "dark";

  return (
    <div className="preferences">
      <select
        className="preferences__language"
        aria-label={t("preferences.language")}
        value={language}
        onChange={(event) => {
          if (isLanguage(event.target.value))
            dispatch(setLanguage(event.target.value));
        }}
      >
        {LANGUAGES.map((option) => (
          <option key={option} value={option} lang={option}>
            {option.toUpperCase()}
          </option>
        ))}
      </select>
      <IconButton
        className="preferences__theme"
        label={t(
          isDark ? "preferences.themeToLight" : "preferences.themeToDark",
        )}
        onClick={() => dispatch(setTheme(isDark ? "light" : "dark"))}
      >
        {isDark ? <SunIcon /> : <MoonIcon />}
      </IconButton>
    </div>
  );
};
