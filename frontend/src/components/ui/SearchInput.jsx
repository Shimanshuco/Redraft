import { Search } from 'lucide-react';

export function SearchInput({ value, onChange, label }) {
  return (
    <div className="relative w-full sm:max-w-xs">
      <Search size={18} className="absolute top-1/2 left-3 -translate-y-1/2 text-muted" aria-hidden="true" />
      <input
        type="search"
        aria-label={label}
        placeholder={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="min-h-11 w-full rounded-md border border-line bg-white pr-3 pl-10 placeholder:text-muted/80"
      />
    </div>
  );
}
