import { CircleCheck, CircleDashed } from 'lucide-react';
import { Panel } from '../ui';

export function ServicesPanel({ services }) {
  const items = [
    { name: 'OpenAI', ready: services.openai, on: 'Writes the new versions', off: 'No key yet, the demo writer is used' },
    { name: 'LinkedIn', ready: services.linkedin, on: 'Accounts can be connected', off: 'No app yet, only the test destination works' },
  ];
  return (
    <Panel title="Connected services">
      <ul className="space-y-3">
        {items.map((item) => {
          const Icon = item.ready ? CircleCheck : CircleDashed;
          return (
            <li key={item.name} className="flex gap-3">
              <Icon size={20} className={`mt-0.5 shrink-0 ${item.ready ? 'text-approve' : 'text-wait'}`} aria-hidden="true" />
              <div>
                <p className="font-semibold">{item.name}</p>
                <p className="text-sm text-muted">{item.ready ? item.on : item.off}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
