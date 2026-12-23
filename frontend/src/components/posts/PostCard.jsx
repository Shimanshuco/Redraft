import { useState } from 'react';
import { ExternalLink, PenLine, Sparkles } from 'lucide-react';
import { formatDate } from '../../utils/format';
import { COLLECTION_METHODS, REWRITE_STATUS } from '../../utils/labels';
import { Badge, Button, StatusBadge } from '../ui';

const SHORT_LENGTH = 260;

export function PostCard({ post, onRewrite }) {
  const [open, setOpen] = useState(false);
  const isLong = post.content.length > SHORT_LENGTH;
  const text = open || !isLong ? post.content : `${post.content.slice(0, SHORT_LENGTH).trimEnd()}…`;

  return (
    <article className="grid gap-4 p-5 lg:grid-cols-[1fr_13rem]">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h2 className="text-lg">{post.authorName}</h2>
          {post.rewrite ? <StatusBadge map={REWRITE_STATUS} value={post.rewrite.status} /> : <Badge color="pencil">New</Badge>}
        </div>
        <p className="mt-0.5 text-sm text-muted">
          {COLLECTION_METHODS[post.origin]}{post.submittedBy && ` by ${post.submittedBy}`}. Posted: {formatDate(post.postedAt)}
        </p>
        <p className="mt-3 max-w-3xl leading-relaxed break-words whitespace-pre-line">{text}</p>
        {isLong && (
          <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="mt-1 font-semibold text-action hover:underline">
            {open ? 'Show less' : 'Show all'}
          </button>
        )}
      </div>
      <div className="flex flex-wrap items-start gap-2 lg:flex-col lg:items-stretch">
        {post.rewrite
          ? <Button to={`/review/${post.rewrite.id}`} variant="secondary" icon={PenLine}>Open draft</Button>
          : <Button icon={Sparkles} onClick={() => onRewrite(post)}>Rewrite with AI</Button>}
        {post.origin !== 'sample' && (
          <a href={post.sourceUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center justify-center gap-2 px-3 font-semibold text-action hover:underline">
            Original post <ExternalLink size={16} aria-hidden="true" />
          </a>
        )}
      </div>
    </article>
  );
}
