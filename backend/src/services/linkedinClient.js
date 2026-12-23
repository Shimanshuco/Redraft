// Every call to LinkedIn goes through this file. Official API only.
// Docs: https://learn.microsoft.com/linkedin/marketing/community-management/shares/posts-api
const env = require('../config/env');

const API = 'https://api.linkedin.com';
const OAUTH = 'https://www.linkedin.com/oauth/v2';

const SCOPES = {
  member: 'openid profile w_member_social',
  organization: 'r_organization_social w_organization_social rw_organization_admin',
};

class LinkedInError extends Error {
  // outcomeUnknown: LinkedIn may have accepted the request although we got no clear answer
  constructor(message, { status = null, outcomeUnknown = false } = {}) {
    super(message);
    this.status = status;
    this.outcomeUnknown = outcomeUnknown;
  }
}

const HINTS = {
  401: 'The LinkedIn connection has expired. Connect the account again.',
  403: 'LinkedIn did not allow this. The app or the account is missing the needed permission.',
  426: 'This LinkedIn API version is retired. Update LINKEDIN_API_VERSION.',
  429: 'The LinkedIn daily limit is reached. Try again tomorrow.',
};

async function request(url, { token, ...options } = {}) {
  let response;
  try {
    response = await fetch(url, {
      ...options,
      headers: {
        ...(token && {
          Authorization: `Bearer ${token}`,
          'LinkedIn-Version': env.LINKEDIN_API_VERSION,
          'X-Restli-Protocol-Version': '2.0.0',
        }),
        ...options.headers,
      },
      signal: AbortSignal.timeout(30_000),
    });
  } catch {
    throw new LinkedInError('LinkedIn did not answer in time.', { outcomeUnknown: true });
  }
  if (response.ok) return response;

  const body = await response.json().catch(() => ({}));
  const reason = HINTS[response.status] || body.message || body.error_description || 'No reason was given.';
  throw new LinkedInError(`LinkedIn answered with ${response.status}: ${reason}`, {
    status: response.status,
    outcomeUnknown: response.status >= 500,
  });
}

function getAuthorizationUrl(kind, state) {
  const params = new URLSearchParams({
    response_type: 'code',
    client_id: env.LINKEDIN_CLIENT_ID,
    redirect_uri: env.linkedinRedirectUri,
    scope: SCOPES[kind],
    state,
  });
  return `${OAUTH}/authorization?${params}`;
}

async function exchangeCode(code) {
  const response = await request(`${OAUTH}/accessToken`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      redirect_uri: env.linkedinRedirectUri,
      client_id: env.LINKEDIN_CLIENT_ID,
      client_secret: env.LINKEDIN_CLIENT_SECRET,
    }),
  });
  const data = await response.json();
  return { token: data.access_token, expiresAt: new Date(Date.now() + data.expires_in * 1000) };
}

async function getMember(token) {
  const profile = await (await request(`${API}/v2/userinfo`, { token })).json();
  return { urn: `urn:li:person:${profile.sub}`, name: profile.name };
}

// Company Pages where the connected person is an administrator.
async function getOrganizations(token) {
  const url = `${API}/rest/organizationAcls?q=roleAssignee&role=ADMINISTRATOR&state=APPROVED&count=50`;
  const { elements = [] } = await (await request(url, { token })).json();
  return Promise.all(
    elements.map(async (element) => {
      const urn = element.organization || element.organizationTarget;
      const page = await (await request(`${API}/rest/organizations/${urn.split(':').pop()}`, { token })).json();
      return { urn, name: page.localizedName };
    })
  );
}

// LinkedIn uses these characters as markup. Without a backslash the post can be cut off.
const escapeText = (text) => text.replace(/[\\|{}@[\]()<>#*_~]/g, '\\$&');

// Hashtags must stay unescaped in the special template so that they become clickable.
function toLinkedInText(text, hashtags) {
  const tagLine = hashtags.map((tag) => `#${tag}`).join(' ');
  const body = tagLine && text.endsWith(tagLine) ? text.slice(0, -tagLine.length) : text;
  const tags = body === text ? '' : hashtags.map((tag) => `{hashtag|\\#|${escapeText(tag)}}`).join(' ');
  return escapeText(body) + tags;
}

// The opposite direction, for posts we read from LinkedIn.
function fromLinkedInText(text) {
  return text
    .replace(/\{hashtag\|\\?[#＃]\|([^}]+)\}/g, '#$1')
    .replace(/@\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\\([\\|{}@[\]()<>#*_~])/g, '$1');
}

const postUrl = (postId) => `https://www.linkedin.com/feed/update/${postId}/`;

async function createPost({ token, authorUrn, text, hashtags }) {
  const response = await request(`${API}/rest/posts`, {
    method: 'POST',
    token,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      author: authorUrn,
      commentary: toLinkedInText(text, hashtags),
      visibility: 'PUBLIC',
      distribution: { feedDistribution: 'MAIN_FEED', targetEntities: [], thirdPartyDistributionChannels: [] },
      lifecycleState: 'PUBLISHED',
      isReshareDisabledByAuthor: false,
    }),
  });
  const postId = response.headers.get('x-restli-id');
  if (!postId) throw new LinkedInError('LinkedIn did not return the post id.', { outcomeUnknown: true });
  return { postId, postUrl: postUrl(postId) };
}

async function getOrganizationPosts({ token, urn }) {
  const params = new URLSearchParams({ author: urn, q: 'author', count: '20', sortBy: 'LAST_MODIFIED' });
  const { elements = [] } = await (
    await request(`${API}/rest/posts?${params}`, { token, headers: { 'X-RestLi-Method': 'FINDER' } })
  ).json();
  return elements
    .filter((post) => post.lifecycleState === 'PUBLISHED' && post.commentary)
    .map((post) => ({
      sourceUrl: postUrl(post.id),
      content: fromLinkedInText(post.commentary),
      postedAt: post.publishedAt ? new Date(post.publishedAt) : null,
    }));
}

module.exports = {
  LinkedInError, getAuthorizationUrl, exchangeCode, getMember, getOrganizations,
  createPost, getOrganizationPosts, toLinkedInText, fromLinkedInText,
};
