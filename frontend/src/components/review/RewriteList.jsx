import { Link } from 'react-router';
import { formatDateTime } from '../../utils/format';
import { REWRITE_STATUS } from '../../utils/labels';
import { Badge, StatusBadge } from '../ui';

export function RewriteList({ rewrites }) {
  return (
    <ul className="divide-y divide-line border border-line bg-white">
      {rewrites.map((rewrite) => (
        <li key={rewrite.id}>
          <Link to={`/review/${rewrite.id}`} className="block p-5 -outline-offset-2 hover:bg-pencil-soft">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge map={REWRITE_STATUS} value={rewrite.status} />
              <Badge>{rewrite.category}</Badge>
              {rewrite.status === 'approved' && rewrite.scheduledAt && (
                <span className="text-sm text-muted">Planned for {formatDateTime(rewrite.scheduledAt)}</span>
              )}
            </div>
            <h2 className="mt-2 text-lg break-words">{rewrite.headline}</h2>
            <p className="mt-1 line-clamp-2 max-w-3xl text-muted">{rewrite.caption}</p>
            <p className="mt-2 text-sm text-muted">From {rewrite.source.authorName}. Changed {formatDateTime(rewrite.updatedAt)}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
