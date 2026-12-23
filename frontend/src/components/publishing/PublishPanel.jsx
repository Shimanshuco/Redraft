import { useState } from 'react';
import { CalendarClock, Send } from 'lucide-react';
import { useFetch } from '../../hooks/useFetch';
import { destinationService, reviewService } from '../../services';
import { formatDateTime, toLocalInput } from '../../utils/format';
import { Alert, Button, Checkbox, ConfirmDialog, Input, LoadError, PageLoader, Panel, Select } from '../ui';

export function PublishPanel({ rewrite, isDirty, onUpdated, onChanged }) {
  const destinations = useFetch(() => destinationService.list(), []);
  const [chosenId, setChosenId] = useState(rewrite.destinationId || '');
  const [time, setTime] = useState(toLocalInput(rewrite.scheduledAt));
  const [checkedLinkedIn, setCheckedLinkedIn] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState('');
  const [scheduling, setScheduling] = useState(false);

  if (destinations.error) return <LoadError error={destinations.error} onRetry={destinations.reload} />;
  if (!destinations.data) return <PageLoader />;

  // Fictional sample posts may only go to the test destination
  const usable = destinations.data.items.filter(
    (item) => item.isActive && !item.isExpired && (rewrite.source.origin !== 'sample' || item.type === 'test')
  );
  const destination = usable.find((item) => item.id === chosenId) || usable[0];
  if (!destination) {
    return <Panel title="Publish"><Alert type="warning">There is no active destination. Turn one on under Destinations.</Alert></Panel>;
  }

  const isUnconfirmed = rewrite.publishingLogs[0]?.status === 'unknown';

  const publish = async () => {
    setError('');
    try {
      const { rewrite: updated } = await reviewService.publish(rewrite.id, {
        destinationId: destination.id, confirmedNotPosted: checkedLinkedIn,
      });
      onUpdated(updated, destination.type === 'test' ? 'Published to the test destination.' : 'Published on LinkedIn.');
    } catch (failure) {
      setConfirming(false);
      setError(failure.message);
      onChanged();
    }
  };

  const schedule = async (scheduledAt) => {
    setScheduling(true);
    setError('');
    try {
      const { rewrite: updated } = await reviewService.schedule(rewrite.id, { scheduledAt, destinationId: destination.id });
      onUpdated(updated, scheduledAt ? 'Post scheduled.' : 'Post removed from the calendar.');
    } catch (failure) {
      setError(failure.message);
    } finally {
      setScheduling(false);
    }
  };

  return (
    <Panel title="Publish">
      <div className="space-y-4">
        {error && <Alert type="error">{error}</Alert>}
        <Select
          label="Destination"
          value={destination.id}
          onChange={(event) => setChosenId(event.target.value)}
          options={usable.map((item) => ({ value: item.id, label: item.name }))}
          hint={destination.type === 'test' ? 'Nothing is sent to LinkedIn. Use it for practice and demonstrations.' : 'This will be public on LinkedIn.'}
        />
        {isUnconfirmed && (
          <Alert type="warning">
            <p className="mb-2">LinkedIn did not confirm the last attempt. The post may already be online.</p>
            <Checkbox label="I checked LinkedIn and the post is not there" checked={checkedLinkedIn} onChange={(event) => setCheckedLinkedIn(event.target.checked)} />
          </Alert>
        )}
        <Button icon={Send} disabled={isDirty || (isUnconfirmed && !checkedLinkedIn)} onClick={() => setConfirming(true)}>
          {rewrite.status === 'failed' ? 'Try again' : 'Publish now'}
        </Button>

        {rewrite.status === 'approved' && (
          <div className="space-y-3 border-t border-line pt-4">
            {rewrite.scheduledAt && <p className="font-semibold">Planned for {formatDateTime(rewrite.scheduledAt)}</p>}
            <Input label="Publish later" type="datetime-local" min={toLocalInput(new Date())} value={time} onChange={(event) => setTime(event.target.value)} />
            <div className="flex flex-wrap gap-3">
              <Button variant="secondary" icon={CalendarClock} disabled={!time || isDirty} loading={scheduling} onClick={() => schedule(new Date(time).toISOString())}>
                {rewrite.scheduledAt ? 'Change time' : 'Schedule'}
              </Button>
              {rewrite.scheduledAt && <Button variant="danger" onClick={() => schedule(null)}>Remove from calendar</Button>}
            </div>
          </div>
        )}
      </div>
      {confirming && (
        <ConfirmDialog
          title="Publish this post?"
          message={destination.type === 'test'
            ? 'The post is saved as published on the test destination. Nothing is sent to LinkedIn.'
            : `The post will be public on LinkedIn as ${destination.name}.`}
          confirmLabel="Publish"
          onConfirm={publish}
          onClose={() => setConfirming(false)}
        />
      )}
    </Panel>
  );
}
