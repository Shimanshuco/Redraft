import { Link } from 'react-router';
import { formatDateTime } from '../../utils/format';
import { PUBLISH_STATUS, REWRITE_STATUS, RUN_STATUS } from '../../utils/labels';
import { StatusBadge } from '../ui';

const draftLink = (row) => (
  <Link to={`/review/${row.rewriteId}`} className="font-semibold text-action hover:underline">{row.headline}</Link>
);

function RunDetails({ details }) {
  if (!details.length) return 'No active sources';
  return (
    <details>
      <summary className="font-semibold text-action">Show sources</summary>
      <ul className="mt-1 space-y-1 text-sm">
        {details.map((item, index) => (
          <li key={index} className={item.result === 'error' ? 'text-correct' : ''}>
            {item.source}: {item.message || `${item.collected} new, ${item.duplicates} duplicates`}
          </li>
        ))}
      </ul>
    </details>
  );
}

// The columns of each table on the History page
export const HISTORY_COLUMNS = {
  collections: [
    { key: 'time', title: 'Started', render: (run) => formatDateTime(run.startedAt) },
    { key: 'trigger', title: 'Started by', render: (run) => (run.triggerType === 'scheduled' ? 'Daily schedule' : run.startedBy || 'A user') },
    { key: 'status', title: 'Result', render: (run) => <StatusBadge map={RUN_STATUS} value={run.status} /> },
    { key: 'new', title: 'New', render: (run) => run.postsCollected },
    { key: 'duplicates', title: 'Duplicates', render: (run) => run.duplicates },
    { key: 'details', title: 'Details', render: (run) => <RunDetails details={run.details} /> },
  ],
  approvals: [
    { key: 'time', title: 'Decided', render: (record) => formatDateTime(record.decidedAt) },
    { key: 'post', title: 'Post', render: draftLink },
    { key: 'decision', title: 'Decision', render: (record) => <StatusBadge map={REWRITE_STATUS} value={record.decision} /> },
    { key: 'reviewer', title: 'Reviewer', render: (record) => record.reviewer },
    { key: 'comment', title: 'Comment', render: (record) => record.comment || 'None' },
  ],
  publishing: [
    { key: 'time', title: 'Started', render: (log) => formatDateTime(log.startedAt) },
    { key: 'post', title: 'Post', render: draftLink },
    { key: 'destination', title: 'Destination', render: (log) => log.destination || 'Removed' },
    {
      key: 'status',
      title: 'Result',
      render: (log) => (
        <>
          <StatusBadge map={PUBLISH_STATUS} value={log.status} />
          {log.errorMessage && <p className="mt-1 text-sm text-correct">{log.errorMessage}</p>}
        </>
      ),
    },
    { key: 'by', title: 'Published by', render: (log) => (log.triggerType === 'scheduled' ? 'Schedule' : log.publishedBy || 'A user') },
    {
      key: 'id',
      title: 'Post id',
      render: (log) => (log.postUrl
        ? <a href={log.postUrl} target="_blank" rel="noreferrer" className="text-sm break-all text-action hover:underline">{log.postId}</a>
        : <span className="text-sm break-all">{log.postId || 'None'}</span>),
    },
  ],
  errors: [
    { key: 'time', title: 'Time', render: (log) => formatDateTime(log.createdAt) },
    { key: 'area', title: 'Area', render: (log) => log.area },
    { key: 'message', title: 'What happened', render: (log) => log.message },
    { key: 'user', title: 'User', render: (log) => log.user || 'System' },
  ],
};
