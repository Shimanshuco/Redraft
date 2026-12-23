import { Avatar } from '../ui';

// Shows the final text as a neutral social post. It is a preview and not a copy of LinkedIn's design.
export function PostPreview({ draft, attribution, accountName = 'Your account' }) {
  return (
    <div className="border border-line p-5">
      <div className="mb-4 flex items-center gap-3">
        <Avatar name={accountName} />
        <p className="font-semibold">{accountName}</p>
      </div>
      <div className="space-y-4 leading-relaxed break-words whitespace-pre-line">
        <p>{draft.headline}</p>
        <p>{draft.caption}</p>
        {draft.includeAttribution && <p>{attribution}</p>}
        {draft.hashtags.length > 0 && <p className="font-semibold text-action">{draft.hashtags.map((tag) => `#${tag}`).join(' ')}</p>}
      </div>
    </div>
  );
}
