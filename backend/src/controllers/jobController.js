const { runCollection } = require('../services/collectionService');
const { publishDuePosts } = require('../services/publishingService');
const { runDailyCollection } = require('../jobs/scheduler');
const { collectionRunView } = require('../views');

async function collectNow(req, res) {
  const run = await runCollection({ triggerType: 'manual', startedBy: req.user.id });
  res.json({ run: collectionRunView(run) });
}

async function dailyCollection(req, res) {
  const run = await runDailyCollection();
  res.json(run.alreadyDone ? { alreadyDone: true } : { run: collectionRunView(run) });
}

async function publishDue(req, res) {
  res.json(await publishDuePosts());
}

module.exports = { collectNow, dailyCollection, publishDue };
