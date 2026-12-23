const CollectionHistory = require('../models/collectionHistoryModel');
const Approval = require('../models/approvalModel');
const PublishingLog = require('../models/publishingLogModel');
const ErrorLog = require('../models/errorLogModel');
const { collectionRunView, approvalView, publishingLogView, errorLogView, pageView } = require('../views');

// The four history lists work the same way and only differ in model and view.
const listFrom = (model, view) => async (req, res) => {
  const { page, pageSize } = req.valid.query;
  const result = await model.findPage({ limit: pageSize, offset: (page - 1) * pageSize });
  res.json(pageView(result, { page, pageSize }, view));
};

module.exports = {
  collections: listFrom(CollectionHistory, collectionRunView),
  approvals: listFrom(Approval, approvalView),
  publishing: listFrom(PublishingLog, publishingLogView),
  errors: listFrom(ErrorLog, errorLogView),
};
