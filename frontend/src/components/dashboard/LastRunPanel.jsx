import { formatDateTime, plural } from '../../utils/format';
import { RUN_STATUS } from '../../utils/labels';
import { Panel, StatusBadge } from '../ui';
import { CollectButton } from '../posts/CollectButton';

export function LastRunPanel({ run, onCollected }) {
  return (
    <Panel title="Daily collection" action={<CollectButton onDone={onCollected} size="small" variant="secondary" />}>
      {run ? (
        <>
          <p className="mb-2"><StatusBadge map={RUN_STATUS} value={run.status} /></p>
          <p>
            {plural(run.postsCollected, 'new post')} and {plural(run.duplicates, 'duplicate')} from {plural(run.sourcesChecked, 'source')}.
          </p>
          <p className="mt-1 text-sm text-muted">Last run {formatDateTime(run.startedAt)}</p>
        </>
      ) : <p className="text-muted">The collection has not run yet.</p>}
    </Panel>
  );
}
