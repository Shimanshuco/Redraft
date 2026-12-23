const env = require('../config/env');
const User = require('../models/userModel');
const authService = require('../services/authService');
const AppError = require('../utils/AppError');
const { safeEqual } = require('../utils/crypto');

const COOKIE_NAME = 'session';

// The user is read from the database on every request, so turning an account off
// or changing its role works immediately and not only after the next sign in.
async function findSessionUser(req) {
  try {
    const user = await User.findById(authService.readSessionToken(req.cookies[COOKIE_NAME]));
    return user?.is_active ? user : null;
  } catch (error) {
    // A missing, changed or expired session is normal. Anything else is a real problem.
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') return null;
    throw error;
  }
}

// For pages that work with and without an account
async function readUser(req, res, next) {
  req.user = await findSessionUser(req);
  next();
}

async function requireLogin(req, res, next) {
  req.user = await findSessionUser(req);
  if (!req.user) throw new AppError(401, 'Please sign in to continue.');
  next();
}

const requireRole = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) throw new AppError(403, 'Only an administrator can do this.');
  next();
};

// For the outside scheduler, which has no user account.
function requireJobSecret(req, res, next) {
  if (!env.JOB_SECRET || !safeEqual(req.get('x-job-secret') || '', env.JOB_SECRET)) {
    throw new AppError(401, 'The job secret is not correct.');
  }
  next();
}

module.exports = { readUser, requireLogin, requireRole, requireJobSecret, COOKIE_NAME };
