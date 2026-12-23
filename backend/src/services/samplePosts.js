// Fictional posts for demonstrating the daily collection without LinkedIn API access.
// Company names, links and figures are invented. They can only go to the test destination.
const SAMPLE_POSTS = [
  'Most students revise by reading the same notes again. Our tutors tried something else this term. Every class ended with five questions and no books. Scores on the final test rose by 18% compared with last term. Remembering is a skill, and it needs practice.',
  'We looked at 240 dashboards built by our customers. The ones people opened every day had fewer than six charts. The rest were opened twice and forgotten. If a number does not change a decision, it does not need a chart. Start with the question and add data later.',
  'Three founders told us the same thing this month. Their first idea was wrong, but their first ten customers were right. Each of them spent two weeks only listening before writing any code. Talking to customers is slow at first and saves months later.',
  'Hiring managers in our network read a resume in about 30 seconds. Projects with a clear result stood out more than long lists of tools. One line about what changed because of your work is worth a full paragraph of duties. Show the problem, your part and the outcome.',
  'Our support team started a weekly habit in March. Every Friday they share one mistake and what it taught them. After four months the same errors happened 25% less often. Nobody was blamed, and more people began to speak up early.',
  'Automation did not replace our analysts. It took away the part of the job they liked least. Weekly reports that needed six hours now take 40 minutes. The team uses the extra time to call customers and ask why the numbers moved.',
];

function getSamplePosts(source, runDate) {
  const day = Math.floor(new Date(`${runDate}T00:00:00Z`).getTime() / 86_400_000);
  const offset = [...source.page_url].reduce((sum, letter) => sum + letter.charCodeAt(0), 0);
  const index = (day + offset) % SAMPLE_POSTS.length;
  return [{
    sourceUrl: `https://www.linkedin.com/feed/update/urn:li:activity:900000000000000${String(index).padStart(4, '0')}/`,
    content: SAMPLE_POSTS[index],
    postedAt: new Date(`${runDate}T03:00:00Z`),
  }];
}

module.exports = { getSamplePosts };
