import type { ButtonHTMLAttributes } from "react";
import "./button.css";

interface IButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  isFullWidth?: boolean;
}

export const Button = ({
  isFullWidth = false,
  className = "",
  type = "button",
  ...props
}: IButtonProps) => {
  return (
    <button
      {...props}
      type={type}
      className={`button ${isFullWidth ? "button--full" : ""} ${className}`.trim()}
    />
  );
};
