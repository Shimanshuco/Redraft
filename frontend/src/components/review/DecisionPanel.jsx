import { useState } from 'react';
import { Check, X } from 'lucide-react';
import { reviewService } from '../../services';
import { Alert, Button, Panel, Textarea } from '../ui';

export function DecisionPanel({ rewrite, isAdmin, isDirty, onUpdated }) {
  const [comment, setComment] = useState('');
  const [working, setWorking] = useState('');
  const [error, setError] = useState(null);

  if (!isAdmin) {
    return <Panel title="Decision"><p className="text-muted">An administrator approves or rejects this draft. You can still edit it.</p></Panel>;
  }

  const decide = async (action, message) => {
    setWorking(action);
    setError(null);
    try {
      const { rewrite: updated } = await reviewService[action](rewrite.id, { revision: rewrite.revision, comment });
      onUpdated(updated, message);
    } catch (failure) {
      setError(failure);
      setWorking('');
    }
  };

  return (
    <Panel title="Decision">
      <div className="space-y-4">
        {error && !error.fields.comment && <Alert type="error">{error.message}</Alert>}
        <Textarea label="Comment" rows={2} hint="Needed when you reject." value={comment} onChange={(event) => setComment(event.target.value)} error={error?.fields.comment} />
        {isDirty && <Alert type="warning">Save your changes before you decide.</Alert>}
        <div className="flex flex-wrap gap-3">
          <Button variant="approve" icon={Check} disabled={isDirty || Boolean(working)} loading={working === 'approve'} onClick={() => decide('approve', 'Post approved.')}>Approve</Button>
          <Button variant="danger" icon={X} disabled={isDirty || Boolean(working)} loading={working === 'reject'} onClick={() => decide('reject', 'Post rejected.')}>Reject</Button>
        </div>
      </div>
    </Panel>
  );
}
