import { Save } from 'lucide-react';
import { MAX_POST_LENGTH } from '../../utils/postText';
import { Alert, Button, Checkbox, Input, Textarea } from '../ui';
import { HashtagInput } from './HashtagInput';

export function DraftEditor({ draft, onChange, errors, message, length, isDirty, isApproved, isLocked, saving, onSave }) {
  const set = (name) => (event) => onChange({ ...draft, [name]: event.target.value });
  const tooLong = length > MAX_POST_LENGTH;

  return (
    <div className="space-y-4">
      {message && <Alert type="error">{message}</Alert>}
      {isApproved && isDirty && <Alert type="warning">Saving a change cancels the approval. The post goes back to review.</Alert>}
      <Input label="Headline" maxLength={200} disabled={isLocked} value={draft.headline} onChange={set('headline')} error={errors.headline} />
      <Textarea label="Caption" rows={11} maxLength={2900} disabled={isLocked} value={draft.caption} onChange={set('caption')} error={errors.caption} />
      <HashtagInput disabled={isLocked} value={draft.hashtags} onChange={(hashtags) => onChange({ ...draft, hashtags })} error={errors.hashtags} />
      <Checkbox
        label="Name the original author and link to the post"
        disabled={isLocked}
        checked={draft.includeAttribution}
        onChange={(event) => onChange({ ...draft, includeAttribution: event.target.checked })}
      />
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <p className={tooLong ? 'font-semibold text-correct' : 'text-muted'}>{length} of {MAX_POST_LENGTH} characters</p>
        {!isLocked && <Button icon={Save} variant="secondary" disabled={!isDirty || tooLong} loading={saving} onClick={onSave}>Save changes</Button>}
      </div>
    </div>
  );
}
