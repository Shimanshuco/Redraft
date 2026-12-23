// Simple checks that help the reviewer. They do not block anything; a person decides.

const words = (text) => text.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];

function phrases(text, size) {
  const list = words(text);
  const result = [];
  for (let i = 0; i + size <= list.length; i += 1) result.push(list.slice(i, i + size).join(' '));
  return result;
}

// Share of the new text (0-100) that repeats five words in a row from the original.
function copiedPercentage(source, rewrite) {
  const original = new Set(phrases(source, 5));
  const created = phrases(rewrite, 5);
  if (!created.length) return 0;
  const copied = created.filter((phrase) => original.has(phrase)).length;
  return Math.round((copied / created.length) * 100);
}

// Numbers are the facts an AI model most often gets wrong.
const numbers = (text) => (text.match(/\d+(?:[.,]\d+)*%?/g) || []).map((n) => n.replace(/,/g, ''));

function numbersNotInSource(source, rewrite) {
  const known = new Set(numbers(source));
  return [...new Set(numbers(rewrite))].filter((number) => !known.has(number));
}

function checkContent(source, { headline, caption }) {
  const text = `${headline}\n${caption}`;
  return {
    copiedPercentage: copiedPercentage(source, text),
    newNumbers: numbersNotInSource(source, text),
  };
}

module.exports = { checkContent };
