import type { HTMLInputTypeAttribute } from "react";

interface FormFieldProps {
  name: string;
  label: string;
  value: string;
  error?: string;
  type?: HTMLInputTypeAttribute;
  min?: number;
  required?: boolean;
  onChange: (value: string) => void;
  onBlur: () => void;
}

const FormField = ({
  name,
  label,
  value,
  error,
  type = "text",
  min,
  required = false,
  onChange,
  onBlur,
}: FormFieldProps) => {
  const errorId = `${name}-error`;
  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-sm font-medium text-gray-700">
        {label}{required ? "*" : ""}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        min={min}
        value={value}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      />
      {error && <p id={errorId} className="mt-1 text-sm text-red-700">{error}</p>}
    </div>
  );
};

export default FormField;
