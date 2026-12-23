import { FormField, controlClasses } from './FormField';

// options: [{ value: 'admin', label: 'Administrator' }]
export function Select({ label, hint, error, options, ...props }) {
  return (
    <FormField label={label} hint={hint} error={error}>
      {(a11y) => (
        <select {...a11y} {...props} className={controlClasses(error)}>
          {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      )}
    </FormField>
  );
}
