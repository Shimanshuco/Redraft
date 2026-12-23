const RUN_LENGTH = 5;

// Splits the source into parts and marks those where five or more words in a row also
// appear in the draft. The review screen underlines them, like a proofreader would.
export function findCopiedParts(source, draft) {
  const draftWords = draft.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
  const draftRuns = new Set();
  for (let i = 0; i + RUN_LENGTH <= draftWords.length; i += 1) {
    draftRuns.add(draftWords.slice(i, i + RUN_LENGTH).join(' '));
  }

  const words = [...source.matchAll(/[\p{L}\p{N}]+/gu)];
  const copied = new Array(words.length).fill(false);
  for (let i = 0; i + RUN_LENGTH <= words.length; i += 1) {
    const run = words.slice(i, i + RUN_LENGTH).map((word) => word[0].toLowerCase()).join(' ');
    if (draftRuns.has(run)) copied.fill(true, i, i + RUN_LENGTH);
  }

  const parts = [];
  let position = 0;
  for (let i = 0; i < words.length; i += 1) {
    if (!copied[i]) continue;
    let last = i;
    while (copied[last + 1]) last += 1;
    const start = words[i].index;
    const end = words[last].index + words[last][0].length;
    if (start > position) parts.push({ text: source.slice(position, start), copied: false });
    parts.push({ text: source.slice(start, end), copied: true });
    position = end;
    i = last;
  }
  if (position < source.length) parts.push({ text: source.slice(position), copied: false });
  return parts;
}
