import { ExternalLink } from 'lucide-react';
import { findCopiedParts } from '../../utils/copiedText';
import { formatDate } from '../../utils/format';

export function SourcePanel({ source, draftText }) {
  const parts = findCopiedParts(source.content, draftText);
  const hasCopies = parts.some((part) => part.copied);
  return (
    <section aria-labelledby="source-title" className="bg-pencil-soft p-5 sm:p-6">
      <h2 id="source-title" className="text-xl">Original</h2>
      <p className="mt-1 text-muted">{source.authorName}. Posted: {formatDate(source.postedAt)}</p>
      <p className="mt-4 leading-relaxed break-words whitespace-pre-line">
        {parts.map((part, index) => (part.copied
          ? <mark key={index} className="bg-pencil text-ink underline decoration-action decoration-2 underline-offset-3">{part.text}</mark>
          : <span key={index}>{part.text}</span>))}
      </p>
      <p className="mt-4 text-sm text-muted">
        {hasCopies ? 'Marked words also appear in the draft. Rewrite them where you can.' : 'No long passages are repeated in the draft.'}
      </p>
      {source.origin === 'sample'
        ? <p className="mt-3 text-sm text-muted">This is a fictional sample post.</p>
        : (
          <a href={source.url} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1.5 font-semibold text-action hover:underline">
            Open on LinkedIn <ExternalLink size={16} aria-hidden="true" />
          </a>
        )}
    </section>
  );
}
