// tabs: [{ value, label }]
export function Tabs({ tabs, value, onChange, label }) {
  return (
    <div role="group" aria-label={label} className="flex gap-1 overflow-x-auto border-b border-line">
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          aria-pressed={tab.value === value}
          onClick={() => onChange(tab.value)}
          className={`border-b-3 px-3 py-2.5 font-semibold whitespace-nowrap -outline-offset-2
            ${tab.value === value ? 'border-action text-ink' : 'border-transparent text-muted hover:text-ink'}`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
