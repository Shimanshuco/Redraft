const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { app, db, request, prepare, newPost } = require('./helpers');

let admin;
let manager;
before(async () => ({ admin, manager } = await prepare()));
after(() => db.close());

const source = (name, extra = {}) => ({
  name, pageUrl: `https://www.linkedin.com/company/${name}`, collectionMethod: 'manual', ...extra,
});

test('TC-08 sources can be added, edited, disabled and enabled', async () => {
  const { body } = await admin.post('/api/sources').send(source('acme')).expect(201);
  const { id } = body.source;
  const edited = await admin.put(`/api/sources/${id}`).send(source('acme', { name: 'Acme India' })).expect(200);
  assert.equal(edited.body.source.name, 'Acme India');
  const off = await admin.patch(`/api/sources/${id}/active`).send({ isActive: false }).expect(200);
  assert.equal(off.body.source.isActive, false);
  await admin.patch(`/api/sources/${id}/active`).send({ isActive: true }).expect(200);
});

test('TC-09 the same page cannot be added twice, even with a different link', async () => {
  await admin.post('/api/sources').send(source('globex')).expect(201);
  await admin.post('/api/sources')
    .send({ ...source('globex'), pageUrl: 'https://in.linkedin.com/company/Globex/posts/?tab=all' }).expect(409);
});

test('TC-10 only LinkedIn page links are accepted', async () => {
  for (const pageUrl of ['https://example.com/company/x', 'https://linkedin.com.evil.com/company/x', 'javascript:alert(1)', 'x']) {
    const response = await admin.post('/api/sources').send({ ...source('bad'), pageUrl }).expect(422);
    assert.ok(response.body.error.fields.pageUrl);
  }
});

test('TC-11 a post can be submitted by hand with permission', async () => {
  const response = await manager.post('/api/posts').send(newPost({ postedAt: '2026-01-15' })).expect(201);
  assert.equal(response.body.post.origin, 'manual');
  const refused = await manager.post('/api/posts').send(newPost({ permissionConfirmed: false })).expect(422);
  assert.ok(refused.body.error.fields.permissionConfirmed);
});

test('TC-12 duplicates are found by link and by text', async () => {
  const post = newPost();
  await admin.post('/api/posts').send(post).expect(201);
  const id = post.sourceUrl.match(/\d+/)[0];
  const sameLink = await admin.post('/api/posts')
    .send(newPost({ sourceUrl: `https://www.linkedin.com/posts/acme_title-activity-${id}-AbCd?utm_source=share` })).expect(409);
  assert.equal(sameLink.body.error.code, 'DUPLICATE_POST');
  const sameText = await admin.post('/api/posts').send(newPost({ content: `  ${post.content.toUpperCase()} !!` })).expect(409);
  assert.ok(sameText.body.error.fields.content);
});

test('TC-13 two identical requests at the same time store one post', async () => {
  const post = newPost();
  const responses = await Promise.all([1, 2, 3].map(() => admin.post('/api/posts').send(post)));
  assert.deepEqual(responses.map((r) => r.status).sort(), [201, 409, 409]);
});

test('TC-14 a collection run stores new posts, counts duplicates and is logged', async () => {
  await admin.post('/api/sources').send(source('sample-one', { collectionMethod: 'sample' })).expect(201);
  const first = await admin.post('/api/collections').expect(200);
  assert.equal(first.body.run.postsCollected, 1);
  const second = await admin.post('/api/collections').expect(200);
  assert.equal(second.body.run.postsCollected, 0);
  assert.equal(second.body.run.duplicates, 1);
  const history = await admin.get('/api/history/collections').expect(200);
  assert.equal(history.body.pagination.total, 2);
});

test('TC-15 the scheduled run happens once per day', async () => {
  const run = () => request(app).post('/api/jobs/daily-collection').set('x-job-secret', 'job-secret-for-tests');
  assert.ok((await run().expect(200)).body.run);
  assert.equal((await run().expect(200)).body.alreadyDone, true);
  await request(app).post('/api/jobs/daily-collection').set('x-job-secret', 'wrong').expect(401);
});

test('TC-16 a source that fails does not stop the others', async () => {
  await admin.post('/api/sources')
    .send(source('needs-api', { collectionMethod: 'linkedin_api', linkedinUrn: 'urn:li:organization:123' })).expect(201);
  const { body } = await admin.post('/api/collections').expect(200);
  assert.equal(body.run.status, 'completed_with_errors');
  assert.equal(body.run.errors, 1);
  const errors = await admin.get('/api/history/errors').expect(200);
  assert.equal(errors.body.items[0].area, 'collection');
});

test('TC-17 posts can be searched and filtered', async () => {
  await admin.post('/api/posts').send(newPost({ authorName: 'Unique 100% Author' })).expect(201);
  const found = await admin.get('/api/posts').query({ search: '100% Author', state: 'new' }).expect(200);
  assert.equal(found.body.pagination.total, 1);
});
