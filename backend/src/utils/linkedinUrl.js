const { sha256 } = require('./crypto');

function parseLinkedInUrl(value) {
  try {
    const url = new URL(value);
    const isLinkedIn = url.hostname === 'linkedin.com' || url.hostname.endsWith('.linkedin.com');
    return isLinkedIn && url.protocol === 'https:' ? url : null;
  } catch {
    return null;
  }
}

const isLinkedInUrl = (value) => parseLinkedInUrl(value) !== null;

const isLinkedInPageUrl = (value) => {
  const url = parseLinkedInUrl(value);
  return Boolean(url && /^\/(company|in|school|showcase)\/[^/]+/.test(url.pathname));
};

// "https://in.linkedin.com/company/Acme/posts/?x=1" -> "https://www.linkedin.com/company/acme"
function cleanPageUrl(value) {
  const [, type, name] = parseLinkedInUrl(value).pathname.split('/');
  return `https://www.linkedin.com/${type}/${name.toLowerCase()}`;
}

// The same post can be shared through several links. They all contain the same number,
// so we compare that number and not the whole address.
function postUrlKey(value) {
  const url = parseLinkedInUrl(value);
  const address = decodeURIComponent(url.pathname);
  const match = address.match(/(activity|share|ugcPost)[-:](\d{10,})/i);
  if (match) return `${match[1].toLowerCase()}:${match[2]}`;
  return `path:${address.toLowerCase().replace(/\/+$/, '')}`;
}

// Ignores capital letters, spacing and punctuation, so small copy-paste changes still match.
const contentHash = (text) => sha256(text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim());

module.exports = { isLinkedInUrl, isLinkedInPageUrl, cleanPageUrl, postUrlKey, contentHash };
