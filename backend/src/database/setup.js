// npm run db:setup - creates the tables and the first administrator.
const fs = require('node:fs');
const path = require('node:path');
const env = require('../config/env');
const db = require('../config/database');
const User = require('../models/userModel');
const SourcePage = require('../models/sourcePageModel');
const authService = require('../services/authService');

const sampleSources = [
  { name: 'Northwind Learning (sample)', pageUrl: 'https://www.linkedin.com/company/sample-northwind-learning' },
  { name: 'Riverstone Analytics (sample)', pageUrl: 'https://www.linkedin.com/company/sample-riverstone-analytics' },
  { name: 'Greenfield Startups (sample)', pageUrl: 'https://www.linkedin.com/company/sample-greenfield-startups' },
];

async function createTables() {
  await db.runScript(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));
}

async function createFirstAdmin() {
  if (!env.ADMIN_EMAIL || !env.ADMIN_PASSWORD) {
    throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env first');
  }
  if (env.isProduction && env.ADMIN_PASSWORD === 'Admin@12345') {
    throw new Error('Choose your own ADMIN_PASSWORD before setting up the production database');
  }
  const existing = await User.findByEmail(env.ADMIN_EMAIL.toLowerCase());
  if (existing) {
    console.log(`Administrator ${existing.email} already exists`);
    return existing;
  }
  const admin = await authService.createAccount({
    name: env.ADMIN_NAME,
    email: env.ADMIN_EMAIL,
    password: env.ADMIN_PASSWORD,
    role: 'admin',
  });
  console.log(`Created administrator ${admin.email}`);
  return admin;
}

async function addSampleSources(adminId) {
  const existing = await SourcePage.count();
  if (existing > 0) return;
  for (const source of sampleSources) {
    await SourcePage.create({ ...source, collectionMethod: 'sample', notes: 'Fictional page for trying the app', createdBy: adminId });
  }
  console.log(`Added ${sampleSources.length} sample source pages`);
}

async function setup() {
  await createTables();
  console.log('Tables are ready');
  const admin = await createFirstAdmin();
  if (env.SEED_SAMPLE_SOURCES) await addSampleSources(admin.id);
}

if (require.main === module) {
  setup()
    .catch((error) => {
      console.error('Database setup failed:', error.message);
      process.exitCode = 1;
    })
    .finally(() => db.close());
}

module.exports = { createTables };
