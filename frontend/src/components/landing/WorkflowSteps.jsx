const STEPS = [
  { title: 'Collect', text: 'Add source pages. Posts arrive once a day through the LinkedIn API, or you add them by hand.' },
  { title: 'Rewrite', text: 'AI writes a new headline, caption and hashtags from the facts in the original.' },
  { title: 'Approve', text: 'A person compares both versions, edits the draft and decides. The decision is recorded.' },
  { title: 'Publish', text: 'Approved posts go to your own LinkedIn profile or Company Page, now or on a date you choose.' },
];

export function WorkflowSteps() {
  return (
    <ol className="grid border-t border-ink sm:grid-cols-2 lg:grid-cols-4">
      {STEPS.map((step, index) => (
        <li key={step.title} className="border-b border-line py-6 pr-6 lg:border-b-0">
          <h3 className="text-xl"><span className="mr-2 text-action">{index + 1}</span>{step.title}</h3>
          <p className="mt-2 text-muted">{step.text}</p>
        </li>
      ))}
    </ol>
  );
}
