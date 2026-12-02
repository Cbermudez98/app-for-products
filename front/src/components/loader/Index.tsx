import type { ReactNode } from "react";
import "./loader.css";

interface ILoaderProps {
  message?: string;
  children?: ReactNode;
}

export const Loader = ({ message = "Cargando...", children }: ILoaderProps) => {
  return (
    <div className="loader" role="status">
      <span className="loader__spinner" aria-hidden="true" />
      <p className="loader__message">{message}</p>
      {children}
    </div>
  );
};
