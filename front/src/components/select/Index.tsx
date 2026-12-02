import { useId, type SelectHTMLAttributes } from "react";
import { errorId } from "../field/errorId";
import { Field } from "../field/Index";

interface ISelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: readonly (string | number)[];
  placeholder?: string;
  error?: string;
}

export const Select = ({
  label,
  options,
  placeholder,
  error,
  id,
  ...props
}: ISelectProps) => {
  const generatedId = useId();
  const selectId = id ?? generatedId;

  return (
    <Field id={selectId} label={label} error={error}>
      <select
        {...props}
        id={selectId}
        className="field__control"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId(selectId) : undefined}
      >
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </Field>
  );
};
