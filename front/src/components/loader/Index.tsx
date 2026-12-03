import type { ReactNode } from "react";
import { useTranslation } from "../../i18n/useTranslation";
import "./loader.css";

interface ILoaderProps {
  message?: string;
  children?: ReactNode;
}

export const Loader = ({ message, children }: ILoaderProps) => {
  const { t } = useTranslation();
  return (
    <div className="loader" role="status">
      <span className="loader__spinner" aria-hidden="true" />
      <p className="loader__message">{message ?? t("common.loading")}</p>
      {children}
    </div>
  );
};
