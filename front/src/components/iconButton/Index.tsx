import type { ButtonHTMLAttributes, ReactNode } from "react";
import "./iconButton.css";

interface IIconButtonProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "aria-label"
> {
  label: string;
  children?: ReactNode;
}

export const IconButton = ({
  label,
  children = "×",
  className = "",
  type = "button",
  ...props
}: IIconButtonProps) => {
  return (
    <button
      {...props}
      type={type}
      aria-label={label}
      className={`icon-button ${className}`.trim()}
    >
      {children}
    </button>
  );
};
