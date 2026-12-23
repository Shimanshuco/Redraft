const { rateLimit, ipKeyGenerator } = require('express-rate-limit');
const env = require('../config/env');

const limit = (options) =>
  rateLimit({
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    skip: () => env.NODE_ENV === 'test' && !options.testable,
    handler: (req, res) => res.status(429).json({ error: { message: options.message } }),
    ...options.settings,
  });

const generalLimit = limit({
  settings: { windowMs: 60_000, limit: 300 },
  message: 'Too many requests. Wait a minute and try again.',
});

// Counts only wrong passwords, for each email and address
const loginLimit = limit({
  testable: true,
  settings: {
    windowMs: 15 * 60_000,
    limit: 8,
    skipSuccessfulRequests: true,
    keyGenerator: (req) => `${ipKeyGenerator(req.ip)}:${req.valid.body.email}`,
  },
  message: 'Too many wrong passwords. Try again in 15 minutes.',
});

// Every AI request costs money
const aiLimit = limit({
  settings: { windowMs: 60 * 60_000, limit: 60, keyGenerator: (req) => req.user.id },
  message: 'You reached the limit of 60 AI rewrites per hour.',
});

module.exports = { generalLimit, loginLimit, aiLimit };
