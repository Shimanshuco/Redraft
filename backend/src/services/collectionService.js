const env = require('../config/env');
const SourcePage = require('../models/sourcePageModel');
const CollectedPost = require('../models/collectedPostModel');
const CollectionHistory = require('../models/collectionHistoryModel');
const Destination = require('../models/destinationModel');
const ErrorLog = require('../models/errorLogModel');
const AppError = require('../utils/AppError');
const { decrypt } = require('../utils/crypto');
const { postUrlKey, contentHash } = require('../utils/linkedinUrl');
const linkedin = require('./linkedinClient');
const { getSamplePosts } = require('./samplePosts');

// Today's date (YYYY-MM-DD) in the configured time zone
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: env.CRON_TIMEZONE }).format(new Date());

const withDuplicateKeys = (post) => ({
  ...post,
  urlKey: postUrlKey(post.sourceUrl),
  contentHash: contentHash(post.content),
});

async function submitManually(input, userId) {
  if (input.sourcePageId && !(await SourcePage.findById(input.sourcePageId))) {
    throw new AppError(404, 'The selected source page does not exist.');
  }
  const post = withDuplicateKeys({ ...input, origin: 'manual', submittedBy: userId });
  const saved = await CollectedPost.createIfNew(post);
  if (saved) return saved;

  const existing = await CollectedPost.findDuplicate(post);
  const sameLink = existing?.url_key === post.urlKey;
  throw new AppError(409, sameLink ? 'A post with this link was already added.' : 'A post with the same text was already added.', {
    code: 'DUPLICATE_POST',
    fields: { [sameLink ? 'sourceUrl' : 'content']: 'Already in the platform' },
  });
}

async function fetchFromLinkedIn(source) {
  const destination = await Destination.findByUrn(source.linkedin_urn);
  if (!destination?.is_active || !destination.access_token_encrypted) {
    throw new Error('Connect this Company Page on the Destinations screen first.');
  }
  return linkedin.getOrganizationPosts({
    token: decrypt(destination.access_token_encrypted),
    urn: source.linkedin_urn,
  });
}

function fetchPosts(source, runDate) {
  return source.collection_method === 'sample' ? getSamplePosts(source, runDate) : fetchFromLinkedIn(source);
}

async function collectFromSource(source, run, runDate) {
  // LinkedIn does not allow scraping, so these pages wait for a person to add posts.
  if (source.collection_method === 'manual') {
    return { source: source.name, result: 'skipped', message: 'Posts are added by hand', collected: 0, duplicates: 0 };
  }

  const posts = (await fetchPosts(source, runDate)).filter((post) => post.content.length >= 30);
  let collected = 0;
  for (const post of posts) {
    const saved = await CollectedPost.createIfNew({
      ...withDuplicateKeys({ ...post, content: post.content.slice(0, 10000) }),
      sourcePageId: source.id,
      collectionRunId: run.id,
      authorName: source.name,
      origin: source.collection_method,
      permissionConfirmed: true,
      permissionNote: source.collection_method === 'sample' ? 'Fictional sample' : 'Official LinkedIn API',
    });
    if (saved) collected += 1;
  }
  await SourcePage.markCollected(source.id);
  return { source: source.name, result: 'checked', collected, duplicates: posts.length - collected };
}

async function runCollection({ triggerType, startedBy = null }) {
  const runDate = today();
  const run = await CollectionHistory.start({ triggerType, runDate, startedBy });
  if (!run) return { alreadyDone: true };

  try {
    const details = [];
    for (const source of await SourcePage.findActive()) {
      try {
        details.push(await collectFromSource(source, run, runDate));
      } catch (error) {
        // One broken source must not stop the others
        await ErrorLog.record('collection', error, { source: source.name, userId: startedBy });
        details.push({ source: source.name, result: 'error', message: error.message, collected: 0, duplicates: 0 });
      }
    }
    const sum = (field) => details.reduce((total, item) => total + item[field], 0);
    const errors = details.filter((item) => item.result === 'error').length;

    return await CollectionHistory.finish(run.id, {
      status: errors ? 'completed_with_errors' : 'completed',
      sourcesChecked: details.length,
      postsCollected: sum('collected'),
      duplicates: sum('duplicates'),
      errors,
      details,
    });
  } catch (error) {
    await ErrorLog.record('collection', error, { userId: startedBy });
    await CollectionHistory.finish(run.id, {
      status: 'failed', sourcesChecked: 0, postsCollected: 0, duplicates: 0, errors: 1,
      details: [{ result: 'error', message: error.message }],
    });
    throw error;
  }
}

module.exports = { submitManually, runCollection };
