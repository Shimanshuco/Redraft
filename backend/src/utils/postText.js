const MAX_POST_LENGTH = 3000;

const hashtagLine = (hashtags) => hashtags.map((tag) => `#${tag}`).join(' ');

function attributionLine(post) {
  return `Inspired by a post from ${post.author_name}: ${post.source_url}`;
}

// The text a reader will see on LinkedIn. The same function is used for the length check,
// the approval snapshot and the publishing request, so they can never disagree.
function buildPostText(rewrite, post) {
  return [
    rewrite.headline,
    rewrite.caption,
    rewrite.include_attribution ? attributionLine(post) : '',
    hashtagLine(rewrite.hashtags),
  ].filter(Boolean).join('\n\n');
}

module.exports = { MAX_POST_LENGTH, buildPostText, attributionLine, hashtagLine };
