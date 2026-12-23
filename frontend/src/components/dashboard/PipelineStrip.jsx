import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router';

// The four required numbers, shown in the order in which a post moves through the platform.
export function PipelineStrip({ counts }) {
  const stages = [
    { to: '/sources', label: 'Source pages', value: counts.sources, note: `${counts.activeSources} active` },
    { to: '/posts', label: 'Collected posts', value: counts.collected, note: `${counts.notRewritten} not rewritten yet` },
    { to: '/review?status=pending_review', label: 'Waiting for approval', value: counts.pending, note: `${counts.approved} approved, ${counts.scheduled} scheduled`, highlight: counts.pending > 0 },
    { to: '/review?status=published', label: 'Published posts', value: counts.published, note: counts.failed ? `${counts.failed} not published` : 'No failed posts' },
  ];
  return (
    <ol className="grid border border-line bg-white sm:grid-cols-2 xl:grid-cols-4">
      {stages.map((stage, index) => (
        <li key={stage.label} className="relative border-b border-line last:border-b-0 sm:odd:border-r sm:nth-3:border-b-0 xl:border-r xl:border-b-0 xl:last:border-r-0">
          <Link to={stage.to} className={`block h-full p-5 -outline-offset-2 hover:bg-pencil-soft ${stage.highlight ? 'bg-wait-soft' : ''}`}>
            <span className="font-semibold">{stage.label}</span>
            <span className="mt-1 block font-display text-5xl font-semibold tabular-nums">{stage.value}</span>
            <span className="mt-1 block text-muted">{stage.note}</span>
          </Link>
          {index < stages.length - 1 && (
            <span aria-hidden="true" className="absolute top-1/2 -right-3.5 z-10 hidden -translate-y-1/2 rounded-full border border-line bg-white p-1 xl:block">
              <ChevronRight size={18} />
            </span>
          )}
        </li>
      ))}
    </ol>
  );
}
