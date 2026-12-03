import { useEffect, useRef, type ReactNode } from "react";
import { useTranslation } from "../../i18n/useTranslation";
import { IconButton } from "../iconButton/Index";
import "./modal.css";

interface IModalProps {
  title: string;
  children: ReactNode;
  onClose: () => void;
  isLocked?: boolean;
  variant?: "modal" | "backdrop";
}

export const Modal = ({
  title,
  children,
  onClose,
  isLocked = false,
  variant = "modal",
}: IModalProps) => {
  const { t } = useTranslation();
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
        event.preventDefault();
        event.stopPropagation();
        if (!isLocked) onClose();
      }}
    >
      <header className="modal__header">
        <h2 className="modal__title">{title}</h2>
        <IconButton
          className="modal__close"
          label={t("common.close")}
          onClick={onClose}
          disabled={isLocked}
        />
      </header>
      {children}
    </dialog>
  );
};
