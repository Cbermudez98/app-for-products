import type { ReactNode } from "react";
import { errorId } from "./errorId";
import "./field.css";

interface IFieldProps {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
}

export const Field = ({ id, label, error, children }: IFieldProps) => {
  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      {children}
      {error && (
        <span className="field__error" id={errorId(id)} role="alert">
          {error}
        </span>
      )}
    </div>
  );
};
