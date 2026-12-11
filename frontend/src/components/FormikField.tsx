import { useField } from "formik";

type FormikFieldProps = {
  name: string;
  label: string;
  type?: string;
  placeholder?: string;
  autoComplete?: string;
  as?: "input" | "textarea";
  rows?: number;
  minLength?: number;
};

function FormikField({
  name,
  label,
  type = "text",
  placeholder,
  autoComplete,
  as = "input",
  rows = 4,
  minLength,
}: FormikFieldProps) {
  const [field, meta] = useField(name);
  const showError = Boolean(meta.touched && meta.error);

  return (
    <label>
      <span>{label}</span>
      {as === "textarea" ? (
        <textarea
          {...field}
          id={name}
          rows={rows}
          placeholder={placeholder}
          aria-invalid={showError}
          aria-describedby={showError ? `${name}-error` : undefined}
        />
      ) : (
        <input
          {...field}
          id={name}
          type={type}
          placeholder={placeholder}
          autoComplete={autoComplete}
          minLength={minLength}
          aria-invalid={showError}
          aria-describedby={showError ? `${name}-error` : undefined}
        />
      )}
      {showError && (
        <small className="field-error" id={`${name}-error`}>
          {meta.error}
        </small>
      )}
    </label>
  );
}

export default FormikField;
