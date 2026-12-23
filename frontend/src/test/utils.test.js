import { expect, test } from 'vitest';
import { findCopiedParts } from '../utils/copiedText';
import { buildPostText } from '../utils/postText';

test('UI-08 copied passages are marked and the text stays complete', () => {
  const source = 'First idea. Scores rose by 18% in one term, they said.';
  const parts = findCopiedParts(source, 'We heard that scores rose by 18% in one term!');
  expect(parts.filter((part) => part.copied).map((part) => part.text)).toEqual(['Scores rose by 18% in one term']);
  expect(parts.map((part) => part.text).join('')).toBe(source);
});

test('UI-09 the preview text has the parts in the right order', () => {
  const draft = { headline: ' Title ', caption: 'Text', hashtags: ['One', 'Two'], includeAttribution: true };
  expect(buildPostText(draft, 'Source')).toBe('Title\n\nText\n\nSource\n\n#One #Two');
  expect(buildPostText({ ...draft, includeAttribution: false, hashtags: [] }, 'Source')).toBe('Title\n\nText');
});
