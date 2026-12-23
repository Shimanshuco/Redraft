// Checks the OpenAI and Supabase connections against small local stand-in servers.
const http = require('node:http');
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');

let openaiAnswer;
let openaiRequest;
const supabaseUsers = new Map();

function readBody(req) {
  return new Promise((resolve) => {
    let data = '';
    req.on('data', (chunk) => { data += chunk; });
    req.on('end', () => resolve(data ? JSON.parse(data) : {}));
  });
}

const server = http.createServer(async (req, res) => {
  const body = await readBody(req);
  const send = (status, data) => {
    res.writeHead(status, { 'content-type': 'application/json' });
    res.end(JSON.stringify(data));
  };
  if (req.url.startsWith('/v1/responses')) {
    openaiRequest = body;
    return send(openaiAnswer.status, openaiAnswer.body);
  }
  if (req.url === '/auth/v1/admin/users') {
    const user = { id: `00000000-0000-4000-8000-${String(supabaseUsers.size + 1).padStart(12, '0')}`, email: body.email };
    supabaseUsers.set(body.email, { ...user, password: body.password });
    return send(200, user);
  }
  if (req.url.startsWith('/auth/v1/token')) {
    const user = supabaseUsers.get(body.email);
    if (!user || user.password !== body.password) return send(400, { error_code: 'invalid_credentials', msg: 'Invalid login credentials' });
    return send(200, { access_token: 'a.b.c', refresh_token: 'r', token_type: 'bearer', expires_in: 3600, user: { id: user.id, email: user.email } });
  }
  return send(404, {});
});

let helpers;
let users;
before(async () => {
  await new Promise((resolve) => { server.listen(0, '127.0.0.1', resolve); });
  const base = `http://127.0.0.1:${server.address().port}`;
  global.testEnv = {
    SUPABASE_URL: base, SUPABASE_ANON_KEY: 'anon', SUPABASE_SERVICE_ROLE_KEY: 'service',
    OPENAI_API_KEY: 'sk-test', OPENAI_BASE_URL: `${base}/v1`,
  };
  helpers = require('./helpers');
  users = await helpers.prepare();
});
after(async () => {
  server.close();
  await helpers.db.close();
});

const answerWith = (content) => {
  openaiAnswer = {
    status: 200,
    body: {
      id: 'resp_1', object: 'response', status: 'completed',
      output: [{ type: 'message', role: 'assistant', content: [{ type: 'output_text', text: JSON.stringify(content), annotations: [] }] }],
    },
  };
};

test('TC-38 Supabase Auth checks the password and no hash is kept by us', async () => {
  await helpers.request(helpers.app).post('/api/auth/login').send({ email: 'admin@test.com', password: 'wrong' }).expect(401);
  const { rows } = await helpers.db.query('SELECT password_hash, auth_user_id FROM users');
  assert.ok(rows.every((row) => row.password_hash === null && row.auth_user_id));
});

test('TC-39 the OpenAI answer is used and cleaned', async () => {
  answerWith({
    headline: 'Practice wins', caption: 'Scores rose by 18%.', hashtags: ['#Study Tips', 'Learning'],
    category: 'Education', sentiment: 'positive', topics: ['revision'],
  });
  const rewrite = await helpers.createRewrite(users.admin);
  assert.deepEqual(rewrite.hashtags, ['StudyTips', 'Learning']);
  assert.equal(rewrite.aiModel, 'gpt-6-luna');
  assert.equal(openaiRequest.text.format.type, 'json_schema');
  assert.match(openaiRequest.input, /<source>/);
});

test('TC-40 an AI failure is explained, logged and creates no post', async () => {
  openaiAnswer = { status: 401, body: { error: { message: 'bad key' } } };
  const post = await users.admin.post('/api/posts').send(helpers.newPost()).expect(201);
  const response = await users.admin.post(`/api/posts/${post.body.post.id}/rewrites`).send({}).expect(502);
  assert.match(response.body.error.message, /API key/);
  answerWith({ headline: '', caption: '' });
  await users.admin.post(`/api/posts/${post.body.post.id}/rewrites`).send({}).expect(502);
  const errors = await users.admin.get('/api/history/errors');
  assert.equal(errors.body.items.filter((item) => item.area === 'ai').length, 2);
  const list = await users.admin.get('/api/posts').query({ state: 'new' });
  assert.equal(list.body.pagination.total, 1);
});
