import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { reviewService } from '../../services';
import { buildPostText } from '../../utils/postText';
import { PublishPanel } from '../publishing/PublishPanel';
import { PublishResult } from '../publishing/PublishResult';
import { Tabs } from '../ui';
import { ContentChecks } from './ContentChecks';
import { DecisionPanel } from './DecisionPanel';
import { DraftEditor } from './DraftEditor';
import { PostPreview } from './PostPreview';
import { RecordList } from './RecordList';
import { SourcePanel } from './SourcePanel';

const VIEWS = [{ value: 'edit', label: 'New draft' }, { value: 'preview', label: 'Preview' }];

const toDraft = ({ headline, caption, hashtags, includeAttribution }) => ({ headline, caption, hashtags, includeAttribution });

// The parent gives this component a key with the revision, so it starts fresh after every save.
export function ReviewWorkspace({ rewrite, onUpdated, onChanged }) {
  const { isAdmin } = useAuth();
  const [draft, setDraft] = useState(() => toDraft(rewrite));
  const [view, setView] = useState('edit');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const isDirty = JSON.stringify(draft) !== JSON.stringify(toDraft(rewrite));
  const isLocked = ['publishing', 'published', 'superseded'].includes(rewrite.status);

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      const { rewrite: updated } = await reviewService.save(rewrite.id, { ...draft, revision: rewrite.revision });
      onUpdated(updated, 'Changes saved.');
    } catch (failure) {
      setError(failure);
      setSaving(false);
    }
  };

  return (
    <>
      <div className="grid border border-ink bg-white lg:grid-cols-2">
        <SourcePanel source={rewrite.source} draftText={`${draft.headline}\n${draft.caption}`} />
        <section aria-label="Draft" className="border-t border-ink p-5 sm:p-6 lg:border-t-0 lg:border-l">
          <div className="mb-5"><Tabs label="Draft view" tabs={VIEWS} value={view} onChange={setView} /></div>
          {view === 'preview'
            ? <PostPreview draft={draft} attribution={rewrite.attribution} accountName={rewrite.destinationName || undefined} />
            : (
              <DraftEditor
                draft={draft}
                onChange={setDraft}
                errors={error?.fields || {}}
                message={error?.message}
                length={buildPostText(draft, rewrite.attribution).length}
                isDirty={isDirty}
                isApproved={rewrite.status === 'approved'}
                isLocked={isLocked}
                saving={saving}
                onSave={save}
              />
            )}
        </section>
      </div>
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-3">
        {rewrite.status === 'pending_review' && <DecisionPanel rewrite={rewrite} isAdmin={isAdmin} isDirty={isDirty} onUpdated={onUpdated} />}
        {isAdmin && ['approved', 'failed'].includes(rewrite.status) && (
          <PublishPanel rewrite={rewrite} isDirty={isDirty} onUpdated={onUpdated} onChanged={onChanged} />
        )}
        <PublishResult log={rewrite.publishingLogs.find((log) => log.status === 'success')} />
        <ContentChecks rewrite={rewrite} />
        <RecordList rewrite={rewrite} />
      </div>
    </>
  );
}
