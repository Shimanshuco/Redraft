import { LoaderCircle } from 'lucide-react';

export function Spinner({ size = 24, label }) {
  return (
    <span role={label ? 'status' : undefined} className="inline-flex items-center gap-2">
      <LoaderCircle size={size} className="animate-spin" aria-hidden="true" />
      {label}
    </span>
  );
}

export function PageLoader({ label = 'Loading' }) {
  return <div className="flex justify-center py-16 text-muted"><Spinner label={label} /></div>;
}
