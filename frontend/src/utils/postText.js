export const MAX_POST_LENGTH = 3000;

// Must build the same text as backend/src/utils/postText.js
export function buildPostText({ headline, caption, hashtags, includeAttribution }, attribution) {
  return [headline.trim(), caption.trim(), includeAttribution ? attribution : '', hashtags.map((tag) => `#${tag}`).join(' ')]
    .filter(Boolean)
    .join('\n\n');
}
