import { Link } from "react-router";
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
}

export const StatusMessage = ({
  title,
  message,
  variant = "info",
  onRetry,
  isRetrying = false,
  showBackLink = false,
  backTo = "/",
  backLabel = "Volver a los productos",
}: IStatusMessageProps) => {
  return (
    <div className="status">
      <section
        className={`status__box status__box--${variant}`}
        role={variant === "error" ? "alert" : "status"}
      >
        <h2 className="status__title">{title}</h2>
        <p className="status__message">{message}</p>
        {onRetry && (
          <button
            className="button"
            type="button"
            onClick={onRetry}
            disabled={isRetrying}
          >
            {isRetrying ? "Reintentando..." : "Reintentar"}
          </button>
        )}
        {showBackLink && (
          <Link className="status__link" to={backTo}>
            {backLabel}
          </Link>
        )}
      </section>
    </div>
  );
};
