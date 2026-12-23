const db = require('../config/database');
const CollectedPost = require('../models/collectedPostModel');
const Rewrite = require('../models/rewriteModel');
const Approval = require('../models/approvalModel');
const ErrorLog = require('../models/errorLogModel');
const AppError = require('../utils/AppError');
const { MAX_POST_LENGTH, buildPostText } = require('../utils/postText');
const aiService = require('./aiService');

const CHANGED_MESSAGE = 'This post was changed by someone else. Reload the page to see the latest version.';

async function getRewrite(id) {
  const rewrite = await Rewrite.findById(id);
  if (!rewrite) throw new AppError(404, 'This rewritten post does not exist.');
  return rewrite;
}

function assertLength(rewrite, post) {
  const length = buildPostText(rewrite, post).length;
  if (length > MAX_POST_LENGTH) {
    throw new AppError(422, `The full post has ${length} characters. LinkedIn allows ${MAX_POST_LENGTH}.`, {
      fields: { caption: 'Shorten the caption' },
    });
  }
}

async function generate(postId, tone, userId) {
  const post = await CollectedPost.findById(postId);
  if (!post) throw new AppError(404, 'This collected post does not exist.');
  if (['publishing', 'published'].includes(post.rewrite_status)) {
    throw new AppError(409, 'This post is already published, so a new version cannot be created.');
  }

  let content;
  try {
    content = await aiService.rewritePost(post, tone);
  } catch (error) {
    await ErrorLog.record('ai', error, { postId, userId, cause: error.cause?.message });
    throw error;
  }
  const created = await Rewrite.createVersion(postId, { ...content, tone, createdBy: userId });
  if (!created) throw new AppError(409, 'This post is already published, so a new version cannot be created.');
  return Rewrite.findById(created.id);
}

async function edit(id, changes, userId) {
  const rewrite = await getRewrite(id);
  const hashtags = aiService.cleanHashtags(changes.hashtags);
  assertLength(
    { ...changes, hashtags, include_attribution: changes.includeAttribution },
    { author_name: rewrite.author_name, source_url: rewrite.source_url }
  );
  const updated = await Rewrite.updateContent(id, { ...changes, hashtags, editedBy: userId });
  if (!updated) {
    const locked = ['publishing', 'published', 'superseded'].includes(rewrite.status);
    throw new AppError(409, locked ? 'This post can no longer be edited.' : CHANGED_MESSAGE);
  }
  return Rewrite.findById(id);
}

// The status change and the approval record are saved together or not at all.
async function decide(id, { decision, revision, comment }, reviewerId) {
  const rewrite = await getRewrite(id);
  if (decision === 'approved') assertLength(rewrite, rewrite);

  await db.withTransaction(async (tx) => {
    const changed = await Rewrite.changeStatus(id, { from: ['pending_review'], to: decision, revision }, tx);
    if (!changed) {
      throw new AppError(409, rewrite.status === 'pending_review' ? CHANGED_MESSAGE : 'Only posts waiting for review can be approved or rejected.');
    }
    await Approval.create(
      { rewriteId: id, revision, decision, comment, reviewerId, contentSnapshot: buildPostText(rewrite, rewrite) },
      tx
    );
  });
  return Rewrite.findById(id);
}

module.exports = { getRewrite, generate, edit, decide };
