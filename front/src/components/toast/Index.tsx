import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "../../redux/store";
import { hideToast } from "../../redux/toastSlice";
import "./toast.css";

const VISIBLE_MS = 5000;

export const Toast = () => {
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
          <button
            className="toast__close"
            type="button"
            aria-label="Cerrar aviso"
            onClick={() => dispatch(hideToast(toast.id))}
          >
            ×
          </button>
        </>
      )}
    </div>
  );
};
