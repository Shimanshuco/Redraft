// The "V" in MVC. The API answers with JSON, so our views are functions that decide which
// fields leave the server. Secrets such as password_hash and tokens are never listed here.
const { checkContent } = require('../services/contentChecks');
const { attributionLine } = require('../utils/postText');

const userView = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  isActive: user.is_active,
  createdAt: user.created_at,
});

const sourceView = (source) => ({
  id: source.id,
  name: source.name,
  pageUrl: source.page_url,
  collectionMethod: source.collection_method,
  linkedinUrn: source.linkedin_urn,
  notes: source.notes,
  isActive: source.is_active,
  postCount: source.post_count ?? 0,
  lastCollectedAt: source.last_collected_at,
  createdAt: source.created_at,
});

const postView = (post) => ({
  id: post.id,
  sourcePageId: post.source_page_id,
  sourceName: post.source_name ?? null,
  sourceUrl: post.source_url,
  authorName: post.author_name,
  content: post.content,
  postedAt: post.posted_at,
  origin: post.origin,
  permissionNote: post.permission_note,
  submittedBy: post.submitted_by_name ?? null,
  createdAt: post.created_at,
  rewrite: post.rewrite_id
    ? { id: post.rewrite_id, status: post.rewrite_status, versionNo: post.rewrite_version, category: post.category }
    : null,
});

const rewriteView = (rewrite) => ({
  id: rewrite.id,
  versionNo: rewrite.version_no,
  revision: rewrite.revision,
  headline: rewrite.headline,
  caption: rewrite.caption,
  hashtags: rewrite.hashtags,
  includeAttribution: rewrite.include_attribution,
  tone: rewrite.tone,
  category: rewrite.category,
  sentiment: rewrite.sentiment,
  topics: rewrite.topics,
  aiModel: rewrite.ai_model,
  status: rewrite.status,
  destinationId: rewrite.destination_id,
  destinationName: rewrite.destination_name,
  scheduledAt: rewrite.scheduled_at,
  createdBy: rewrite.created_by_name,
  editedBy: rewrite.edited_by_name,
  createdAt: rewrite.created_at,
  updatedAt: rewrite.updated_at,
  source: {
    postId: rewrite.collected_post_id,
    url: rewrite.source_url,
    authorName: rewrite.author_name,
    pageName: rewrite.source_name,
    content: rewrite.source_content,
    postedAt: rewrite.posted_at,
    origin: rewrite.origin,
  },
});

const versionView = (version) => ({
  id: version.id,
  versionNo: version.version_no,
  status: version.status,
  tone: version.tone,
  createdAt: version.created_at,
});

const approvalView = (record) => ({
  id: record.id,
  rewriteId: record.rewritten_post_id,
  headline: record.headline,
  revision: record.revision,
  decision: record.decision,
  comment: record.comment,
  contentSnapshot: record.content_snapshot,
  reviewer: record.reviewer_name,
  decidedAt: record.decided_at,
});

const publishingLogView = (log) => ({
  id: log.id,
  rewriteId: log.rewritten_post_id,
  headline: log.headline,
  destination: log.destination_name,
  attemptNo: log.attempt_no,
  mode: log.mode,
  triggerType: log.trigger_type,
  status: log.status,
  postId: log.linkedin_post_id,
  postUrl: log.linkedin_post_url,
  errorMessage: log.error_message,
  publishedBy: log.published_by_name,
  startedAt: log.started_at,
  finishedAt: log.finished_at,
});

const rewriteDetailView = ({ rewrite, versions, approvals, publishingLogs }) => ({
  ...rewriteView(rewrite),
  attribution: attributionLine(rewrite),
  checks: checkContent(rewrite.source_content, rewrite),
  versions: versions.map(versionView),
  approvals: approvals.map(approvalView),
  publishingLogs: publishingLogs.map(publishingLogView),
});

const collectionRunView = (run) => ({
  id: run.id,
  triggerType: run.trigger_type,
  status: run.status,
  sourcesChecked: run.sources_checked,
  postsCollected: run.posts_collected,
  duplicates: run.duplicates,
  errors: run.errors,
  details: run.details,
  startedBy: run.started_by_name ?? null,
  startedAt: run.started_at,
  finishedAt: run.finished_at,
});

const errorLogView = (log) => ({
  id: log.id,
  area: log.area,
  message: log.message,
  user: log.user_name,
  createdAt: log.created_at,
});

const destinationView = (destination) => ({
  id: destination.id,
  name: destination.name,
  type: destination.type,
  isActive: destination.is_active,
  tokenExpiresAt: destination.token_expires_at,
  isExpired: Boolean(destination.token_expires_at && destination.token_expires_at <= new Date()),
  connectedBy: destination.connected_by_name ?? null,
});

const activityView = (item) => ({
  type: item.type,
  title: item.title,
  person: item.person,
  happenedAt: item.happened_at,
  rewriteId: item.rewrite_id,
});

const pageView = ({ rows, total }, { page, pageSize }, view) => ({
  items: rows.map(view),
  pagination: { page, pageSize, total, totalPages: Math.max(1, Math.ceil(total / pageSize)) },
});

module.exports = {
  userView, sourceView, postView, rewriteView, rewriteDetailView, approvalView, publishingLogView,
  collectionRunView, errorLogView, destinationView, activityView, pageView,
};
