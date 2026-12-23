import { CircleCheck, CircleX, Download, Send, TriangleAlert } from 'lucide-react';
import { Link } from 'react-router';
import { formatDateTime } from '../../utils/format';

const TYPES = {
  collected: { icon: Download, text: 'Collected from', color: 'text-action' },
  approved: { icon: CircleCheck, text: 'Approved', color: 'text-approve' },
  rejected: { icon: CircleX, text: 'Rejected', color: 'text-correct' },
  published: { icon: Send, text: 'Published', color: 'text-ink' },
  publish_failed: { icon: TriangleAlert, text: 'Could not publish', color: 'text-correct' },
};

export function ActivityList({ items }) {
  if (!items.length) return <p className="text-muted">Collected, approved and published posts will appear here.</p>;
  return (
    <ul className="divide-y divide-line">
      {items.map((item) => {
        const { icon: Icon, text, color } = TYPES[item.type];
        return (
          <li key={`${item.type}-${item.happenedAt}-${item.title}`} className="flex gap-3 py-3 first:pt-0 last:pb-0">
            <Icon size={20} className={`mt-0.5 shrink-0 ${color}`} aria-hidden="true" />
            <div className="min-w-0">
              <p>
                {text}{' '}
                {item.rewriteId
                  ? <Link to={`/review/${item.rewriteId}`} className="font-semibold text-action hover:underline">{item.title}</Link>
                  : <strong>{item.title}</strong>}
              </p>
              <p className="text-sm text-muted">{item.person ? `${item.person}, ` : ''}{formatDateTime(item.happenedAt)}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
