// Each test file gets its own empty in-memory PostgreSQL database.
// To test against a real server, set TEST_DATABASE_URL. Its database is EMPTIED every time,
// so the name has to end with "_test".
const testDatabase = process.env.TEST_DATABASE_URL || '';
if (testDatabase && !new URL(testDatabase).pathname.endsWith('_test')) {
  throw new Error('The database name in TEST_DATABASE_URL must end with _test');
}

Object.assign(process.env, {
  NODE_ENV: 'test',
  JWT_SECRET: 'a'.repeat(64),
  ENCRYPTION_KEY: 'b'.repeat(64),
  JOB_SECRET: 'job-secret-for-tests',
  CLIENT_URL: 'http://localhost:5173',
  DATABASE_URL: testDatabase,
  SUPABASE_URL: '',
  OPENAI_API_KEY: '',
  LINKEDIN_CLIENT_ID: 'test-client',
  LINKEDIN_CLIENT_SECRET: 'test-secret',
  LINKEDIN_ENABLE_ORGANIZATIONS: 'true',
  LINKEDIN_REDIRECT_URI: '',
  ...global.testEnv,
});

const request = require('supertest');
const app = require('../src/app');
const db = require('../src/config/database');
const { createTables } = require('../src/database/setup');
const authService = require('../src/services/authService');

const PASSWORD = 'Password123';

async function prepare() {
  if (testDatabase) await db.runScript('DROP SCHEMA public CASCADE; CREATE SCHEMA public;');
  await createTables();
  await authService.createAccount({ name: 'Asha Admin', email: 'admin@test.com', password: PASSWORD, role: 'admin' });
  await authService.createAccount({ name: 'Manu Manager', email: 'manager@test.com', password: PASSWORD, role: 'content_manager' });
  return { admin: await signIn('admin@test.com'), manager: await signIn('manager@test.com') };
}

async function signIn(email) {
  const agent = request.agent(app);
  await agent.post('/api/auth/login').send({ email, password: PASSWORD }).expect(200);
  return agent;
}

let counter = 1000000000;
function newPost(overrides = {}) {
  counter += 1;
  return {
    sourceUrl: `https://www.linkedin.com/feed/update/urn:li:activity:${counter}/`,
    authorName: 'Example Company',
    content: `Our team tested number ${counter} with students. Results improved by 18% in one term. Practice beats reading notes again.`,
    permissionConfirmed: true,
    ...overrides,
  };
}

async function createRewrite(agent, overrides) {
  const post = await agent.post('/api/posts').send(newPost(overrides)).expect(201);
  const rewrite = await agent.post(`/api/posts/${post.body.post.id}/rewrites`).send({}).expect(201);
  return rewrite.body.rewrite;
}

async function createApproved(admin, overrides) {
  const rewrite = await createRewrite(admin, overrides);
  await admin.post(`/api/rewrites/${rewrite.id}/approve`).send({ revision: rewrite.revision }).expect(200);
  return rewrite;
}

module.exports = { app, db, request, prepare, newPost, createRewrite, createApproved, PASSWORD };
