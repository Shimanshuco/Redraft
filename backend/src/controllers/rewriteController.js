const Rewrite = require('../models/rewriteModel');
const Approval = require('../models/approvalModel');
const PublishingLog = require('../models/publishingLogModel');
const reviewService = require('../services/reviewService');
const publishingService = require('../services/publishingService');
const { rewriteView, rewriteDetailView, pageView } = require('../views');

async function sendDetail(res, rewrite) {
  const [versions, approvals, publishingLogs] = await Promise.all([
    Rewrite.findByPost(rewrite.collected_post_id),
    Approval.findByRewrite(rewrite.id),
    PublishingLog.findByRewrite(rewrite.id),
  ]);
  res.json({ rewrite: rewriteDetailView({ rewrite, versions, approvals, publishingLogs }) });
}

async function list(req, res) {
  const { query } = req.valid;
  const range = { limit: query.pageSize, offset: (query.page - 1) * query.pageSize };
  res.json(pageView(await Rewrite.findPage({ ...query, ...range }), query, rewriteView));
}

async function calendar(req, res) {
  const { from, to } = req.valid.query;
  res.json({ items: (await Rewrite.findBetween(from, to)).map(rewriteView) });
}

async function show(req, res) {
  await sendDetail(res, await reviewService.getRewrite(req.valid.params.id));
}

async function edit(req, res) {
  await sendDetail(res, await reviewService.edit(req.valid.params.id, req.valid.body, req.user.id));
}

async function approve(req, res) {
  const decision = { ...req.valid.body, decision: 'approved' };
  await sendDetail(res, await reviewService.decide(req.valid.params.id, decision, req.user.id));
}

async function reject(req, res) {
  const decision = { ...req.valid.body, decision: 'rejected' };
  await sendDetail(res, await reviewService.decide(req.valid.params.id, decision, req.user.id));
}

async function publish(req, res) {
  const options = { ...req.valid.body, userId: req.user.id };
  await sendDetail(res, await publishingService.publish(req.valid.params.id, options));
}

async function schedule(req, res) {
  await sendDetail(res, await publishingService.schedule(req.valid.params.id, req.valid.body));
}

module.exports = { list, calendar, show, edit, approve, reject, publish, schedule };
