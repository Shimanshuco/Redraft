const cron = require('node-cron');
const env = require('../config/env');
const CollectionHistory = require('../models/collectionHistoryModel');
const { runCollection } = require('../services/collectionService');
const { publishDuePosts } = require('../services/publishingService');

async function runDailyCollection() {
  await CollectionHistory.failInterrupted();
  return runCollection({ triggerType: 'scheduled' });
}

const safely = (name, job) => () => job().catch((error) => console.error(`${name} failed:`, error.message));

function startScheduler() {
  if (!cron.validate(env.COLLECTION_CRON)) throw new Error(`COLLECTION_CRON is not valid: ${env.COLLECTION_CRON}`);
  const options = { timezone: env.CRON_TIMEZONE, noOverlap: true };
  cron.schedule(env.COLLECTION_CRON, safely('Daily collection', runDailyCollection), options);
  cron.schedule('* * * * *', safely('Scheduled publishing', publishDuePosts), options);
  console.log(`Scheduler is on: collection at "${env.COLLECTION_CRON}" (${env.CRON_TIMEZONE})`);
}

module.exports = { startScheduler, runDailyCollection };
