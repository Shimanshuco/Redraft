const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { db, prepare, createRewrite, createApproved } = require('./helpers');
const { checkContent } = require('../src/services/contentChecks');

let admin;
let manager;
before(async () => ({ admin, manager } = await prepare()));
after(() => db.close());

const edits = (rewrite, extra = {}) => ({
  revision: rewrite.revision, headline: 'A new headline', caption: 'A new caption', hashtags: ['#Work', 'work', 'New Ideas!'],
  includeAttribution: true, ...extra,
});

test('TC-18 rewriting gives a headline, caption, hashtags and category', async () => {
  const rewrite = await createRewrite(manager);
  assert.ok(rewrite.headline && rewrite.caption);
  assert.ok(rewrite.hashtags.length >= 3);
  assert.equal(rewrite.category, 'Education');
  assert.equal(rewrite.status, 'pending_review');
});

test('TC-19 writing again adds a version and replaces the old one', async () => {
  const first = await createRewrite(admin);
  const second = await admin.post(`/api/posts/${first.source.postId}/rewrites`).send({ tone: 'friendly' }).expect(201);
  assert.equal(second.body.rewrite.versionNo, 2);
  const old = await admin.get(`/api/rewrites/${first.id}`);
  assert.equal(old.body.rewrite.status, 'superseded');
});

test('TC-20 edits are saved and hashtags are cleaned', async () => {
  const rewrite = await createRewrite(manager);
  const { body } = await manager.put(`/api/rewrites/${rewrite.id}`).send(edits(rewrite)).expect(200);
  assert.deepEqual(body.rewrite.hashtags, ['work', 'NewIdeas']);
  assert.equal(body.rewrite.revision, 2);
  assert.equal(body.rewrite.editedBy, 'Manu Manager');
});

test('TC-21 an old copy of the page cannot overwrite newer text', async () => {
  const rewrite = await createRewrite(admin);
  await admin.put(`/api/rewrites/${rewrite.id}`).send(edits(rewrite)).expect(200);
  await manager.put(`/api/rewrites/${rewrite.id}`).send(edits(rewrite)).expect(409);
  await admin.post(`/api/rewrites/${rewrite.id}/approve`).send({ revision: 1 }).expect(409);
});

test('TC-22 approval stores who, when and which text', async () => {
  const rewrite = await createApproved(admin);
  const { body } = await admin.get(`/api/rewrites/${rewrite.id}`);
  assert.equal(body.rewrite.status, 'approved');
  assert.equal(body.rewrite.approvals[0].reviewer, 'Asha Admin');
  assert.ok(body.rewrite.approvals[0].decidedAt);
  assert.ok(body.rewrite.approvals[0].contentSnapshot.includes(rewrite.headline));
});

test('TC-23 rejecting needs a reason, and managers cannot decide', async () => {
  const rewrite = await createRewrite(admin);
  await admin.post(`/api/rewrites/${rewrite.id}/reject`).send({ revision: 1 }).expect(422);
  await manager.post(`/api/rewrites/${rewrite.id}/approve`).send({ revision: 1 }).expect(403);
  const { body } = await admin.post(`/api/rewrites/${rewrite.id}/reject`).send({ revision: 1, comment: 'Too long' }).expect(200);
  assert.equal(body.rewrite.status, 'rejected');
});

test('TC-24 editing an approved post sends it back to review', async () => {
  const rewrite = await createApproved(admin);
  const { body } = await admin.put(`/api/rewrites/${rewrite.id}`).send(edits(rewrite)).expect(200);
  assert.equal(body.rewrite.status, 'pending_review');
});

test('TC-25 approval records cannot be changed, even in the database', async () => {
  await createApproved(admin);
  await assert.rejects(db.query(`UPDATE approval_records SET comment = 'changed'`), /cannot be changed/);
  await assert.rejects(db.query('DELETE FROM approval_records'), /cannot be changed/);
});

test('TC-26 text that is too long for LinkedIn is refused', async () => {
  const rewrite = await createRewrite(admin);
  await admin.put(`/api/rewrites/${rewrite.id}`).send(edits(rewrite, { caption: 'x'.repeat(2900) })).expect(422);
});

test('TC-27 the checks find copied text and new numbers', () => {
  const source = 'Sales grew by 1,200 units and 18% in one year because the team listened.';
  assert.equal(checkContent(source, { headline: '', caption: source }).copiedPercentage, 100);
  const result = checkContent(source, { headline: 'Growth of 18%', caption: 'Over 1200 units sold, up 45% since 2019' });
  assert.deepEqual(result.newNumbers, ['45%', '2019']);
});
