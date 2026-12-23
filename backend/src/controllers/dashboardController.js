const env = require('../config/env');
const Dashboard = require('../models/dashboardModel');
const CollectionHistory = require('../models/collectionHistoryModel');
const { activityView, collectionRunView } = require('../views');

async function show(req, res) {
  const [counts, activity, runs] = await Promise.all([
    Dashboard.getCounts(),
    Dashboard.getRecentActivity(),
    CollectionHistory.findPage({ limit: 1, offset: 0 }),
  ]);
  res.json({
    counts: {
      sources: counts.sources,
      activeSources: counts.active_sources,
      collected: counts.collected,
      notRewritten: counts.not_rewritten,
      pending: counts.pending,
      approved: counts.approved,
      scheduled: counts.scheduled,
      published: counts.published,
      failed: counts.failed,
    },
    activity: activity.map(activityView),
    lastRun: runs.rows[0] ? collectionRunView(runs.rows[0]) : null,
  });
}

// Tells the frontend which outside services are connected. Only yes or no, never a key.
function services(req, res) {
  res.json({
    openai: env.hasOpenAI,
    linkedin: env.hasLinkedIn,
    linkedinOrganizations: env.hasLinkedIn && env.LINKEDIN_ENABLE_ORGANIZATIONS,
  });
}

module.exports = { show, services };
