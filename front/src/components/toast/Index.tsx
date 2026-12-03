import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router";
import type { RootState } from "../../redux/store";
import { hideToast } from "../../redux/toastSlice";
import { useTranslation } from "../../i18n/useTranslation";
import { IconButton } from "../iconButton/Index";
import "./toast.css";

const VISIBLE_MS = 5000;

export const Toast = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const toast = useSelector((state: RootState) => state.toast.current);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element?.showPopover) return;
    const isOpen = element.matches(":popover-open");
    if (toast) {
      if (isOpen) element.hidePopover();
      element.showPopover();
    } else if (isOpen) {
      element.hidePopover();
    }
  }, [toast]);

  useEffect(() => {
    if (!toast || toast.isPersistent) return;
    const timer = setTimeout(() => dispatch(hideToast(toast.id)), VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [toast, dispatch]);

  return (
    <div
      ref={ref}
      popover="manual"
      className={`toast toast--${toast?.variant ?? "info"}`}
      role="status"
      aria-live="polite"
    >
      {toast && (
        <>
          {toast.isPersistent && (
            <span className="toast__spinner" aria-hidden="true" />
          )}
          <p className="toast__message">{toast.message}</p>
          {toast.link && (
            <Link
              className="toast__link"
              to={toast.link.to}
              onClick={() => dispatch(hideToast(toast.id))}
            >
              {toast.link.label}
            </Link>
          )}
          <IconButton
            label={t("common.closeNotice")}
            onClick={() => dispatch(hideToast(toast.id))}
          />
        </>
      )}
    </div>
  );
};
