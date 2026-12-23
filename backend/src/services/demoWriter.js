// Used only when OPENAI_API_KEY is empty, so the whole workflow can be shown without a key.
// It follows fixed rules and rearranges the source. It is not AI, and the app says so.

const CATEGORY_WORDS = {
  Technology: ['ai', 'software', 'data', 'digital', 'cloud', 'automation', 'tool', 'app'],
  Careers: ['career', 'job', 'interview', 'skill', 'hiring', 'intern', 'resume', 'graduates'],
  Education: ['student', 'students', 'learning', 'course', 'college', 'teacher', 'study', 'learners'],
  Marketing: ['brand', 'marketing', 'campaign', 'audience', 'content', 'customers'],
  Leadership: ['leader', 'team', 'manager', 'culture', 'managers'],
  Finance: ['finance', 'revenue', 'budget', 'investment', 'cash', 'profit'],
  Startups: ['startup', 'founder', 'funding', 'founders', 'startups'],
};

const OPENINGS = {
  Technology: 'A practical look at how technology changes everyday work.',
  Careers: 'Something useful for anyone planning their next career step.',
  Education: 'A small lesson about how people really learn.',
  Marketing: 'A reminder that good marketing starts with people.',
  Leadership: 'One for everyone who works with a team.',
  Finance: 'Clear numbers lead to calmer decisions.',
  Startups: 'A lesson from the early days of building something new.',
  Other: 'An idea worth a minute of your day.',
};

function findCategory(text) {
  const found = text.toLowerCase().match(/[a-z]+/g) || [];
  const scores = Object.entries(CATEGORY_WORDS).map(([name, list]) => [
    name, found.filter((word) => list.includes(word)).length,
  ]);
  const [best, score] = scores.sort((a, b) => b[1] - a[1])[0];
  return score > 0 ? best : 'Other';
}

const cut = (text, length) => {
  if (text.length <= length) return text;
  return `${text.slice(0, length).replace(/\s+\S*$/, '')}…`;
};

function writeDemoPost({ content }, tone) {
  const category = findCategory(content);
  const sentences = content
    .replace(/#[\p{L}\p{N}_]+/gu, '')
    .split(/(?<=[.!?])\s+|\n+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length > 15);
  const [main = cut(content, 160), ...rest] = sentences;
  const points = rest.slice(0, 3).map((point) => `• ${cut(point, 160)}`);

  return {
    headline: cut(main.replace(/[.!]$/, ''), 90),
    caption: [
      OPENINGS[category],
      points.length ? `The main points:\n${points.join('\n')}` : cut(main, 300),
      tone === 'friendly' ? 'What would you add? Tell me in the comments.' : 'How does this compare with your experience?',
    ].join('\n\n'),
    hashtags: [category === 'Other' ? 'Ideas' : category, 'Learning', 'ProfessionalGrowth'],
    category,
    sentiment: 'neutral',
    topics: category === 'Other' ? [] : [category.toLowerCase()],
  };
}

module.exports = { writeDemoPost };
