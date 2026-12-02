import type { ReactNode, Ref } from "react";
import "./formSection.css";

interface IFormSectionProps {
  title: string;
  children: ReactNode;
  ref?: Ref<HTMLFieldSetElement>;
}

export const FormSection = ({ title, children, ref }: IFormSectionProps) => {
  return (
    <fieldset className="form-section" ref={ref}>
      <legend className="form-section__title">{title}</legend>
      {children}
    </fieldset>
  );
};

export const FormRow = ({ children }: { children: ReactNode }) => {
  return <div className="form-section__row">{children}</div>;
};
