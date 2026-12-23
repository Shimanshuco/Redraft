const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { app, db, request, prepare, PASSWORD } = require('./helpers');

let admin;
let manager;
before(async () => ({ admin, manager } = await prepare()));
after(() => db.close());

test('TC-01 correct details sign the user in and hide the password', async () => {
  const response = await request(app).post('/api/auth/login').send({ email: 'ADMIN@test.com', password: PASSWORD }).expect(200);
  assert.equal(response.body.user.role, 'admin');
  assert.ok(!JSON.stringify(response.body).includes('hash'));
  assert.match(response.headers['set-cookie'][0], /HttpOnly; SameSite=Lax/);
});

test('TC-02 a wrong password and an unknown email get the same answer', async () => {
  const wrong = await request(app).post('/api/auth/login').send({ email: 'admin@test.com', password: 'nope' }).expect(401);
  const unknown = await request(app).post('/api/auth/login').send({ email: 'nobody@test.com', password: 'nope' }).expect(401);
  assert.deepEqual(wrong.body, unknown.body);
});

test('TC-03 protected pages need a session, and sign out ends it', async () => {
  await request(app).get('/api/dashboard').expect(401);
  const agent = request.agent(app);
  await agent.post('/api/auth/login').send({ email: 'admin@test.com', password: PASSWORD });
  assert.equal((await agent.get('/api/auth/me').expect(200)).body.user.email, 'admin@test.com');
  await agent.post('/api/auth/logout').expect(204);
  assert.equal((await agent.get('/api/auth/me').expect(200)).body.user, null);
  await agent.get('/api/dashboard').expect(401);
});

test('TC-04 a content manager cannot use administrator functions', async () => {
  await manager.get('/api/users').expect(403);
  await manager.get('/api/history/errors').expect(403);
  await manager.post('/api/collections').expect(403);
  await manager.post('/api/sources').send({}).expect(403);
});

test('TC-05 an administrator can add a user, and turning it off works at once', async () => {
  const created = await admin.post('/api/users')
    .send({ name: 'New Person', email: 'new@test.com', password: 'Password123', role: 'content_manager' }).expect(201);
  const agent = request.agent(app);
  await agent.post('/api/auth/login').send({ email: 'new@test.com', password: 'Password123' }).expect(200);
  await admin.patch(`/api/users/${created.body.user.id}`).send({ isActive: false }).expect(200);
  await agent.get('/api/dashboard').expect(401);
});

test('TC-06 administrators cannot remove their own access', async () => {
  const me = await admin.get('/api/auth/me');
  await admin.patch(`/api/users/${me.body.user.id}`).send({ role: 'content_manager' }).expect(409);
});

test('TC-07 repeated wrong passwords are blocked', async () => {
  const attempt = () => request(app).post('/api/auth/login').send({ email: 'victim@test.com', password: 'wrong' });
  for (let i = 0; i < 8; i += 1) await attempt().expect(401);
  await attempt().expect(429);
});
