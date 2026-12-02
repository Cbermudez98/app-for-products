import { useId, type InputHTMLAttributes } from "react";
import { errorId } from "../field/errorId";
import { Field } from "../field/Index";

interface IInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export const Input = ({ label, error, id, ...props }: IInputProps) => {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <Field id={inputId} label={label} error={error}>
      <input
        {...props}
        id={inputId}
        className="field__control"
        aria-invalid={error ? true : props["aria-invalid"]}
        aria-describedby={error ? errorId(inputId) : undefined}
      />
    </Field>
  );
};
