import { useEffect, useRef, type ReactNode } from "react";
import "./modal.css";

interface IModalProps {
  title: string;
  children: ReactNode;
  onClose: () => void;
  isLocked?: boolean;
  variant?: "modal" | "backdrop";
}

// "modal": ventana centrada. "backdrop": panel que sube desde abajo
export const Modal = ({
  title,
  children,
  onClose,
  isLocked = false,
  variant = "modal",
}: IModalProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className={`modal modal--${variant}`}
      aria-label={title}
      onCancel={(event) => {
        // Escape: el cierre lo decide el componente padre
        event.preventDefault();
        event.stopPropagation();
        if (!isLocked) onClose();
      }}
    >
      <header className="modal__header">
        <h2 className="modal__title">{title}</h2>
        <button
          className="modal__close"
          type="button"
          aria-label="Cerrar"
          onClick={onClose}
          disabled={isLocked}
        >
          ×
        </button>
      </header>
      {children}
    </dialog>
  );
};
