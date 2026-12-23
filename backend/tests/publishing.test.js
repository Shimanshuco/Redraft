const { test, before, after, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const { app, db, request, prepare, createRewrite, createApproved } = require('./helpers');
const Destination = require('../src/models/destinationModel');
const { encrypt } = require('../src/utils/crypto');
const { toLinkedInText, fromLinkedInText } = require('../src/services/linkedinClient');

let admin;
let testDestination;
let member;
const realFetch = global.fetch;

before(async () => {
  ({ admin } = await prepare());
  testDestination = (await Destination.findByUrn('urn:test:destination')).id;
  member = await Destination.saveConnection({
    name: 'Asha', type: 'member', urn: 'urn:li:person:abc', encryptedToken: encrypt('secret-token'),
    expiresAt: new Date(Date.now() + 86_400_000), connectedBy: null,
  });
});
afterEach(() => { global.fetch = realFetch; });
after(() => db.close());

const publish = (id, body = {}) => admin.post(`/api/rewrites/${id}/publish`).send({ destinationId: testDestination, ...body });

test('TC-28 a post without approval cannot be published', async () => {
  const rewrite = await createRewrite(admin);
  await publish(rewrite.id).expect(409);
});

test('TC-29 an approved post is published to the test destination and logged', async () => {
  const rewrite = await createApproved(admin);
  const { body } = await publish(rewrite.id).expect(200);
  assert.equal(body.rewrite.status, 'published');
  assert.equal(body.rewrite.publishingLogs[0].mode, 'test');
  assert.ok(body.rewrite.publishingLogs[0].finishedAt);
  await publish(rewrite.id).expect(409);
});

test('TC-30 two clicks at the same time publish once', async () => {
  const rewrite = await createApproved(admin);
  const responses = await Promise.all([publish(rewrite.id), publish(rewrite.id)]);
  assert.deepEqual(responses.map((r) => r.status).sort(), [200, 409]);
});

test('TC-31 a live post is sent to the official Posts API in the right format', async () => {
  let call;
  global.fetch = async (url, options) => {
    call = { url, options };
    return new Response(null, { status: 201, headers: { 'x-restli-id': 'urn:li:share:777' } });
  };
  const rewrite = await createApproved(admin);
  const { body } = await publish(rewrite.id, { destinationId: member.id }).expect(200);
  assert.equal(call.url, 'https://api.linkedin.com/rest/posts');
  assert.equal(call.options.headers.Authorization, 'Bearer secret-token');
  assert.equal(call.options.headers['LinkedIn-Version'], '202609');
  const sent = JSON.parse(call.options.body);
  assert.equal(sent.author, 'urn:li:person:abc');
  assert.match(sent.commentary, /\{hashtag\|\\#\|Education\}/);
  assert.equal(body.rewrite.publishingLogs[0].postUrl, 'https://www.linkedin.com/feed/update/urn:li:share:777/');
});

test('TC-32 a refused post is marked as failed and can be tried again', async () => {
  global.fetch = async () => Response.json({ message: 'No' }, { status: 403 });
  const rewrite = await createApproved(admin);
  await publish(rewrite.id, { destinationId: member.id }).expect(502);
  const failed = await admin.get(`/api/rewrites/${rewrite.id}`);
  assert.equal(failed.body.rewrite.status, 'failed');
  assert.equal(failed.body.rewrite.publishingLogs[0].status, 'failed');
  const { body } = await publish(rewrite.id).expect(200);
  assert.equal(body.rewrite.publishingLogs[0].attemptNo, 2);
});

test('TC-33 after a timeout the user must check LinkedIn before a retry', async () => {
  global.fetch = async () => { throw new Error('timeout'); };
  const rewrite = await createApproved(admin);
  await publish(rewrite.id, { destinationId: member.id }).expect(502);
  const blocked = await publish(rewrite.id).expect(409);
  assert.equal(blocked.body.error.code, 'CHECK_LINKEDIN_FIRST');
  await publish(rewrite.id, { confirmedNotPosted: true }).expect(200);
});

test('TC-34 a scheduled post is published when its time comes', async () => {
  const rewrite = await createApproved(admin);
  const schedule = (scheduledAt) =>
    admin.put(`/api/rewrites/${rewrite.id}/schedule`).send({ scheduledAt, destinationId: testDestination });
  await schedule('2020-01-01T10:00:00Z').expect(422);
  await schedule(new Date(Date.now() + 3_600_000).toISOString()).expect(200);
  await db.query(`UPDATE ai_rewritten_posts SET scheduled_at = now() - interval '1 minute' WHERE id = $1`, [rewrite.id]);
  const run = await request(app).post('/api/jobs/publish-due').set('x-job-secret', 'job-secret-for-tests').expect(200);
  assert.deepEqual(run.body, { published: 1, failed: 0 });
  const { body } = await admin.get(`/api/rewrites/${rewrite.id}`);
  assert.equal(body.rewrite.publishingLogs[0].triggerType, 'scheduled');
});

test('TC-35 an expired connection cannot be used', async () => {
  await db.query(`UPDATE destinations SET token_expires_at = now() - interval '1 day' WHERE id = $1`, [member.id]);
  const rewrite = await createApproved(admin);
  await publish(rewrite.id, { destinationId: member.id }).expect(422);
});

test('TC-36 special characters are escaped for LinkedIn and read back correctly', () => {
  const text = 'Growth (18%) for a_b *now*\n\n#Work #Ideas';
  const sent = toLinkedInText(text, ['Work', 'Ideas']);
  assert.equal(sent, 'Growth \\(18%\\) for a\\_b \\*now\\*\n\n{hashtag|\\#|Work} {hashtag|\\#|Ideas}');
  assert.equal(fromLinkedInText(sent), text);
});

test('TC-37 connecting LinkedIn stores an encrypted token that is never sent to the browser', async () => {
  const { body } = await admin.get('/api/linkedin/connect?kind=member').expect(200);
  const state = new URL(body.url).searchParams.get('state');
  assert.equal(new URL(body.url).searchParams.get('redirect_uri'), 'http://localhost:5173/api/linkedin/callback');
  global.fetch = async (url) => (String(url).includes('accessToken')
    ? Response.json({ access_token: 'very-secret', expires_in: 5000 })
    : Response.json({ sub: 'new1', name: 'New Member' }));
  const callback = await admin.get('/api/linkedin/callback').query({ code: 'abc', state }).expect(302);
  assert.match(callback.headers.location, /linkedin=connected$/);
  const saved = await Destination.findByUrn('urn:li:person:new1');
  assert.ok(!saved.access_token_encrypted.includes('very-secret'));
  const list = await admin.get('/api/destinations');
  assert.ok(!JSON.stringify(list.body).includes('oken_encrypted'));
  const forged = await admin.get('/api/linkedin/callback').query({ code: 'abc', state: 'forged' }).expect(302);
  assert.match(forged.headers.location, /linkedin=expired$/);
});
