import { ExternalLink } from 'lucide-react';
import { formatDateTime } from '../../utils/format';
import { Panel } from '../ui';

export function PublishResult({ log }) {
  if (!log) return null;
  return (
    <Panel title="Published">
      <p>{formatDateTime(log.finishedAt)}{log.destination && ` on ${log.destination}`}</p>
      <p className="mt-1 text-sm break-all text-muted">Post id: {log.postId}</p>
      {log.mode === 'test' && <p className="mt-2 text-muted">This was a test. Nothing was sent to LinkedIn.</p>}
      {log.postUrl && (
        <a href={log.postUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1.5 font-semibold text-action hover:underline">
          Open on LinkedIn <ExternalLink size={16} aria-hidden="true" />
        </a>
      )}
    </Panel>
  );
}
