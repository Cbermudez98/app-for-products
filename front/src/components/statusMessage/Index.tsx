import type { ReactNode } from "react";
import { Link } from "react-router";
import { useTranslation } from "../../i18n/useTranslation";
import { Button } from "../button/Index";
import "./statusMessage.css";

interface IStatusMessageProps {
  title: string;
  message: string;
  variant?: "info" | "error";
  onRetry?: () => void;
  isRetrying?: boolean;
  showBackLink?: boolean;
  backTo?: string;
  backLabel?: string;
  children?: ReactNode;
}

export const StatusMessage = ({
  title,
  message,
  variant = "info",
  onRetry,
  isRetrying = false,
  showBackLink = false,
  backTo = "/",
  backLabel,
  children,
}: IStatusMessageProps) => {
  const { t } = useTranslation();
  return (
    <div className="status">
      <section
        className={`status__box status__box--${variant}`}
        role={variant === "error" ? "alert" : "status"}
      >
        <h2 className="status__title">{title}</h2>
        <p className="status__message">{message}</p>
        {children}
        {onRetry && (
          <Button onClick={onRetry} disabled={isRetrying}>
            {isRetrying ? t("common.retrying") : t("common.retry")}
          </Button>
        )}
        {showBackLink && (
          <Link className="status__link" to={backTo}>
            {backLabel ?? t("common.backToProducts")}
          </Link>
        )}
      </section>
    </div>
  );
};
