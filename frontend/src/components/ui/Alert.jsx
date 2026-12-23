import { CircleAlert, CircleCheck, Info } from 'lucide-react';

const TYPES = {
  error: { icon: CircleAlert, classes: 'bg-correct-soft text-correct' },
  warning: { icon: CircleAlert, classes: 'bg-wait-soft text-wait' },
  success: { icon: CircleCheck, classes: 'bg-approve-soft text-approve' },
  info: { icon: Info, classes: 'bg-pencil-soft text-action-dark' },
};

export function Alert({ type = 'info', children, action }) {
  const { icon: Icon, classes } = TYPES[type];
  return (
    <div role={type === 'error' ? 'alert' : undefined} className={`flex flex-wrap items-center gap-x-3 gap-y-2 rounded-md px-4 py-3 ${classes}`}>
      <Icon size={20} className="shrink-0" aria-hidden="true" />
      <div className="min-w-36 flex-1">{children}</div>
      {action}
    </div>
  );
}
