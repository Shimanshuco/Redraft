const COLORS = {
  wait: 'bg-wait-soft text-wait',
  approve: 'bg-approve-soft text-approve',
  correct: 'bg-correct-soft text-correct',
  pencil: 'bg-pencil-soft text-action-dark',
  ink: 'bg-ink text-white',
  plain: 'bg-desk text-muted',
};

export function Badge({ color = 'plain', children }) {
  return (
    <span className={`inline-flex items-center rounded-sm px-2 py-0.5 text-sm font-semibold whitespace-nowrap ${COLORS[color]}`}>
      {children}
    </span>
  );
}

// <StatusBadge map={REWRITE_STATUS} value="approved" />
export function StatusBadge({ map, value }) {
  const status = map[value] || { label: value, color: 'plain' };
  return <Badge color={status.color}>{status.label}</Badge>;
}
