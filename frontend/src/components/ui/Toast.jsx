import { CircleAlert, CircleCheck, X } from 'lucide-react';

export function Toast({ type, message, onClose }) {
  const Icon = type === 'error' ? CircleAlert : CircleCheck;
  return (
    <div
      role={type === 'error' ? 'alert' : 'status'}
      className={`flex w-full max-w-sm items-start gap-3 rounded-md px-4 py-3 text-white shadow-lg ${type === 'error' ? 'bg-correct' : 'bg-ink'}`}
    >
      <Icon size={20} className="mt-0.5 shrink-0" aria-hidden="true" />
      <p className="flex-1">{message}</p>
      <button type="button" onClick={onClose} aria-label="Close message"><X size={18} aria-hidden="true" /></button>
    </div>
  );
}
