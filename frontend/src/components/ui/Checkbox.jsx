export function Checkbox({ label, error, ...props }) {
  return (
    <div>
      <label className="flex items-start gap-2.5">
        <input type="checkbox" className="mt-1 size-4.5 shrink-0 accent-action" {...props} />
        <span>{label}</span>
      </label>
      {error && <p className="mt-1 text-sm text-correct">{error}</p>}
    </div>
  );
}
