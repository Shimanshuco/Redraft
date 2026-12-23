import { Alert, Badge, Panel } from '../ui';

const SENTIMENT_COLORS = { positive: 'approve', neutral: 'plain', negative: 'correct' };

export function ContentChecks({ rewrite }) {
  const { copiedPercentage, newNumbers } = rewrite.checks;
  return (
    <Panel title="Checks for the reviewer">
      <div className="space-y-3">
        <Alert type={copiedPercentage > 20 ? 'warning' : 'success'}>
          {copiedPercentage}% of the saved draft repeats the original word for word.
        </Alert>
        <Alert type={newNumbers.length ? 'warning' : 'success'}>
          {newNumbers.length
            ? `These numbers are not in the original: ${newNumbers.join(', ')}. Check or remove them.`
            : 'Every number in the draft also appears in the original.'}
        </Alert>
      </div>
      <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
        <dt className="text-muted">Category</dt><dd>{rewrite.category}</dd>
        <dt className="text-muted">Sentiment</dt><dd><Badge color={SENTIMENT_COLORS[rewrite.sentiment]}>{rewrite.sentiment}</Badge></dd>
        <dt className="text-muted">Topics</dt><dd>{rewrite.topics.join(', ') || 'None'}</dd>
        <dt className="text-muted">Written by</dt>
        <dd>{rewrite.aiModel === 'demo-writer' ? 'Demo writer (fixed rules, not AI)' : rewrite.aiModel}</dd>
      </dl>
    </Panel>
  );
}
