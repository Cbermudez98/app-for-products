import type { InputHTMLAttributes, ReactNode } from "react";
import "./checkbox.css";

interface ICheckboxProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type"
> {
  children: ReactNode;
}

export const Checkbox = ({ children, ...props }: ICheckboxProps) => {
  return (
    <label className="checkbox">
      <input {...props} className="checkbox__input" type="checkbox" />
      <span>{children}</span>
    </label>
  );
};
