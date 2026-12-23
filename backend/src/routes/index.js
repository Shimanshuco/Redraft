const express = require('express');
const validate = require('../middleware/validate');
const { readUser, requireLogin, requireRole, requireJobSecret } = require('../middleware/auth');
const { loginLimit, aiLimit } = require('../middleware/rateLimits');
const rules = require('../validators/schemas');
const auth = require('../controllers/authController');
const users = require('../controllers/userController');
const sources = require('../controllers/sourceController');
const posts = require('../controllers/postController');
const rewrites = require('../controllers/rewriteController');
const destinations = require('../controllers/destinationController');
const linkedin = require('../controllers/linkedinController');
const history = require('../controllers/historyController');
const dashboard = require('../controllers/dashboardController');
const jobs = require('../controllers/jobController');

const router = express.Router();
const adminOnly = requireRole('admin');

// ---------- Public ----------
router.get('/health', (req, res) => res.json({ status: 'ok' }));
router.post('/auth/login', validate({ body: rules.login }), loginLimit, auth.login);
router.post('/auth/logout', auth.logout);
router.get('/auth/me', readUser, auth.me);

// ---------- Outside scheduler ----------
router.post('/jobs/daily-collection', requireJobSecret, jobs.dailyCollection);
router.post('/jobs/publish-due', requireJobSecret, jobs.publishDue);

// ---------- Everything below needs a signed in user ----------
router.use(requireLogin);

router.get('/dashboard', dashboard.show);
router.get('/services', dashboard.services);

router.get('/sources', validate({ query: rules.sourceList }), sources.list);
router.post('/sources', adminOnly, validate({ body: rules.source }), sources.create);
router.put('/sources/:id', adminOnly, validate({ params: rules.id, body: rules.source }), sources.update);
router.patch('/sources/:id/active', adminOnly, validate({ params: rules.id, body: rules.active }), sources.setActive);

router.get('/posts', validate({ query: rules.postList }), posts.list);
router.post('/posts', validate({ body: rules.post }), posts.create);
router.post('/posts/:id/rewrites', validate({ params: rules.id, body: rules.generate }), aiLimit, posts.generate);
router.post('/collections', adminOnly, jobs.collectNow);

router.get('/rewrites', validate({ query: rules.rewriteList }), rewrites.list);
router.get('/rewrites/calendar', validate({ query: rules.calendar }), rewrites.calendar);
router.get('/rewrites/:id', validate({ params: rules.id }), rewrites.show);
router.put('/rewrites/:id', validate({ params: rules.id, body: rules.editRewrite }), rewrites.edit);
router.post('/rewrites/:id/approve', adminOnly, validate({ params: rules.id, body: rules.approve }), rewrites.approve);
router.post('/rewrites/:id/reject', adminOnly, validate({ params: rules.id, body: rules.reject }), rewrites.reject);
router.post('/rewrites/:id/publish', adminOnly, validate({ params: rules.id, body: rules.publish }), rewrites.publish);
router.put('/rewrites/:id/schedule', adminOnly, validate({ params: rules.id, body: rules.schedule }), rewrites.schedule);

router.get('/destinations', destinations.list);
router.patch('/destinations/:id/active', adminOnly, validate({ params: rules.id, body: rules.active }), destinations.setActive);
router.get('/linkedin/connect', adminOnly, linkedin.connect);
router.get('/linkedin/callback', adminOnly, linkedin.callback);

router.get('/history/collections', validate({ query: rules.pageOnly }), history.collections);
router.get('/history/approvals', validate({ query: rules.pageOnly }), history.approvals);
router.get('/history/publishing', validate({ query: rules.pageOnly }), history.publishing);
router.get('/history/errors', adminOnly, validate({ query: rules.pageOnly }), history.errors);

router.get('/users', adminOnly, users.list);
router.post('/users', adminOnly, validate({ body: rules.createUser }), users.create);
router.patch('/users/:id', adminOnly, validate({ params: rules.id, body: rules.updateUser }), users.update);

module.exports = router;
