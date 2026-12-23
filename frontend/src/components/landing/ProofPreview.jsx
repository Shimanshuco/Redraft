import { Badge } from '../ui';

// A small, fixed example of what the review screen shows.
export function ProofPreview() {
  return (
    <figure className="border border-ink bg-white">
      <div className="grid sm:grid-cols-2">
        <div className="bg-pencil-soft p-5 sm:p-6">
          <p className="mb-3 font-display font-semibold">Original</p>
          <p className="leading-relaxed">
            Every class ended with five questions and no books. Scores on the final test{' '}
            <mark className="bg-pencil text-ink">rose by 18% compared with last term</mark>.
            Remembering is a skill, and it needs practice.
          </p>
        </div>
        <div className="border-t border-ink p-5 sm:border-t-0 sm:border-l sm:p-6">
          <div className="mb-3 flex items-center justify-between gap-2">
            <p className="font-display font-semibold">New draft</p>
            <Badge color="wait">Waiting for review</Badge>
          </div>
          <p className="leading-relaxed">
            <strong>Close the book, then ask the question.</strong> One tutoring team swapped re-reading for five quick
            questions a day. Final scores rose by 18% compared with last term.
          </p>
          <p className="mt-3 text-action">#StudyTips #Learning</p>
        </div>
      </div>
      <figcaption className="border-t border-ink px-5 py-3 text-muted">
        Blue marks show words that were copied, so the reviewer knows what to change.
      </figcaption>
    </figure>
  );
}
