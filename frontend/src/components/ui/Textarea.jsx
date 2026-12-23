import { FormField, controlClasses } from './FormField';

export function Textarea({ label, hint, error, rows = 5, ...props }) {
  return (
    <FormField label={label} hint={hint} error={error}>
      {(a11y) => <textarea {...a11y} {...props} rows={rows} className={`${controlClasses(error)} resize-y leading-relaxed`} />}
    </FormField>
  );
}
