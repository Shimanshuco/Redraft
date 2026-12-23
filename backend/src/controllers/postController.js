const CollectedPost = require('../models/collectedPostModel');
const collectionService = require('../services/collectionService');
const reviewService = require('../services/reviewService');
const { postView, rewriteView, pageView } = require('../views');

const toRange = ({ page, pageSize }) => ({ limit: pageSize, offset: (page - 1) * pageSize });

async function list(req, res) {
  const { query } = req.valid;
  const result = await CollectedPost.findPage({ ...query, ...toRange(query) });
  res.json(pageView(result, query, postView));
}

async function create(req, res) {
  const post = await collectionService.submitManually(req.valid.body, req.user.id);
  res.status(201).json({ post: postView(post) });
}

async function generate(req, res) {
  const rewrite = await reviewService.generate(req.valid.params.id, req.valid.body.tone, req.user.id);
  res.status(201).json({ rewrite: rewriteView(rewrite) });
}

module.exports = { list, create, generate };
