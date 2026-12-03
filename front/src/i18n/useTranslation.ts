import { useContext } from "react";
import { I18nContext } from "./i18n";

export const useTranslation = () => useContext(I18nContext);
