import { useId } from 'react';

export const controlClasses = (error) =>
  `w-full rounded-md border bg-white px-3 py-2.5 text-ink placeholder:text-muted/80
   disabled:bg-desk disabled:text-muted ${error ? 'border-correct' : 'border-line hover:border-muted'}`;

// Label, help text and error message shared by Input, Textarea and Select.
export function FormField({ label, hint, error, children }) {
  const id = useId();
  const messageId = `${id}-message`;
  const message = error || hint;
  return (
    <div>
      <label htmlFor={id} className="mb-1 block font-semibold">{label}</label>
      {children({ id, 'aria-invalid': Boolean(error), 'aria-describedby': message ? messageId : undefined })}
      {message && (
        <p id={messageId} className={`mt-1 text-sm ${error ? 'text-correct' : 'text-muted'}`}>{message}</p>
      )}
    </div>
  );
}
