import { Link } from 'react-router';
import { formatDateTime } from '../../utils/format';
import { PUBLISH_STATUS, REWRITE_STATUS } from '../../utils/labels';
import { Panel, StatusBadge } from '../ui';

// Everything that happened to this draft: decisions, publishing attempts and versions.
export function RecordList({ rewrite }) {
  const { approvals, publishingLogs, versions } = rewrite;
  return (
    <Panel title="Record">
      <div className="space-y-5">
        {approvals.map((record) => (
          <div key={record.id}>
            <StatusBadge map={REWRITE_STATUS} value={record.decision} />
            <p className="mt-1">{record.reviewer}, {formatDateTime(record.decidedAt)}</p>
            {record.comment && <p className="text-muted">“{record.comment}”</p>}
          </div>
        ))}
        {publishingLogs.map((log) => (
          <div key={log.id}>
            <StatusBadge map={PUBLISH_STATUS} value={log.status} />
            <p className="mt-1">Attempt {log.attemptNo}, {formatDateTime(log.startedAt)}</p>
            {log.errorMessage && <p className="text-correct">{log.errorMessage}</p>}
          </div>
        ))}
        <div>
          <h3 className="mb-1">Versions</h3>
          <ul className="space-y-1">
            {versions.map((version) => (
              <li key={version.id}>
                {version.id === rewrite.id
                  ? <strong>Version {version.versionNo} (this one)</strong>
                  : <Link to={`/review/${version.id}`} className="text-action hover:underline">Version {version.versionNo}</Link>}
                <span className="text-muted">, {version.tone}, {formatDateTime(version.createdAt)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Panel>
  );
}
