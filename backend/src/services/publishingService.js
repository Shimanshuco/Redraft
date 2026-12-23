const db = require('../config/database');
const Rewrite = require('../models/rewriteModel');
const Approval = require('../models/approvalModel');
const Destination = require('../models/destinationModel');
const PublishingLog = require('../models/publishingLogModel');
const ErrorLog = require('../models/errorLogModel');
const AppError = require('../utils/AppError');
const { decrypt } = require('../utils/crypto');
const { buildPostText } = require('../utils/postText');
const linkedin = require('./linkedinClient');
const { getRewrite } = require('./reviewService');

async function getUsableDestination(destinationId, rewrite) {
  const destination = destinationId && (await Destination.findById(destinationId));
  if (!destination || !destination.is_active) throw new AppError(422, 'Choose an active destination.');
  if (destination.type !== 'test') {
    if (rewrite.origin === 'sample') {
      throw new AppError(422, 'Sample posts are fictional, so they can only go to the test destination.');
    }
    if (destination.token_expires_at && destination.token_expires_at <= new Date()) {
      throw new AppError(422, 'The LinkedIn connection has expired. Connect the account again on the Destinations screen.');
    }
  }
  return destination;
}

async function send(destination, rewrite) {
  if (destination.type === 'test') return { postId: `urn:test:post:${rewrite.id}`, postUrl: null };
  return linkedin.createPost({
    token: decrypt(destination.access_token_encrypted),
    authorUrn: destination.linkedin_urn,
    text: buildPostText(rewrite, rewrite),
    hashtags: rewrite.hashtags,
  });
}

async function assertSafeToRetry(rewrite, confirmedNotPosted) {
  const last = await PublishingLog.lastForSourcePost(rewrite.collected_post_id);
  if (last?.status === 'unknown' && !confirmedNotPosted) {
    throw new AppError(409, 'LinkedIn did not confirm the last attempt. Check on LinkedIn that the post is not there before trying again.', {
      code: 'CHECK_LINKEDIN_FIRST',
    });
  }
}

async function publish(id, { destinationId, confirmedNotPosted = false, triggerType = 'manual', userId = null }) {
  const rewrite = await getRewrite(id);
  if (!['approved', 'failed'].includes(rewrite.status)) {
    throw new AppError(409, 'Only approved posts can be published.');
  }
  if (!(await Approval.isApproved(id, rewrite.revision))) {
    throw new AppError(409, 'This version of the post has no approval.');
  }
  const destination = await getUsableDestination(destinationId, rewrite);
  await assertSafeToRetry(rewrite, confirmedNotPosted);

  // Claim the post first. If two people click Publish together, only one gets past this point.
  const log = await db.withTransaction(async (tx) => {
    const claimed = await Rewrite.changeStatus(
      id, { from: ['approved', 'failed'], to: 'publishing', revision: rewrite.revision }, tx
    );
    if (!claimed) throw new AppError(409, 'This post is already being published.');
    return PublishingLog.start({
      rewriteId: id,
      destinationId: destination.id,
      mode: destination.type === 'test' ? 'test' : 'live',
      triggerType,
      publishedBy: userId,
    }, tx);
  });

  let result;
  try {
    result = await send(destination, rewrite);
  } catch (error) {
    await db.withTransaction(async (tx) => {
      await PublishingLog.finish(log.id, { status: error.outcomeUnknown ? 'unknown' : 'failed', errorMessage: error.message }, tx);
      await Rewrite.changeStatus(id, { from: ['publishing'], to: 'failed' }, tx);
    });
    await ErrorLog.record('publishing', error, { rewriteId: id, attempt: log.attempt_no, userId });
    throw new AppError(502, error.message);
  }

  await db.withTransaction(async (tx) => {
    await PublishingLog.finish(log.id, { status: 'success', ...result }, tx);
    await Rewrite.changeStatus(id, { from: ['publishing'], to: 'published' }, tx);
  });
  return Rewrite.findById(id);
}

async function schedule(id, { scheduledAt, destinationId }) {
  const rewrite = await getRewrite(id);
  if (rewrite.status !== 'approved') throw new AppError(409, 'Only approved posts can be scheduled.');
  if (scheduledAt) {
    if (scheduledAt <= new Date()) {
      throw new AppError(422, 'Choose a time in the future.', { fields: { scheduledAt: 'Must be in the future' } });
    }
    await getUsableDestination(destinationId, rewrite);
    await assertSafeToRetry(rewrite, false);
  }
  const saved = await Rewrite.schedule(id, { scheduledAt, destinationId });
  if (!saved) throw new AppError(409, 'Only approved posts can be scheduled.');
  return Rewrite.findById(id);
}

async function publishDuePosts() {
  await PublishingLog.recoverInterrupted();
  let published = 0;
  let failed = 0;
  for (const post of await Rewrite.findDue()) {
    try {
      await publish(post.id, { destinationId: post.destination_id, triggerType: 'scheduled' });
      published += 1;
    } catch (error) {
      failed += 1;
      // A 502 is already logged and marked as failed. Other problems (for example an expired
      // connection) happen before publishing, so take the post off the schedule and report it.
      if (error.status !== 502) {
        await Rewrite.schedule(post.id, { scheduledAt: null, destinationId: null });
        await ErrorLog.record('publishing', error, { rewriteId: post.id, scheduled: true });
      }
    }
  }
  return { published, failed };
}

module.exports = { publish, schedule, publishDuePosts };
