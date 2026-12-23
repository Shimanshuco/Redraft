import { FormField, controlClasses } from './FormField';

export function Input({ label, hint, error, className = '', ...props }) {
  return (
    <FormField label={label} hint={hint} error={error}>
      {(a11y) => <input {...a11y} {...props} className={`${controlClasses(error)} ${className}`} />}
    </FormField>
  );
}
