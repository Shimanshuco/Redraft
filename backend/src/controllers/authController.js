const env = require('../config/env');
const authService = require('../services/authService');
const { COOKIE_NAME } = require('../middleware/auth');
const { userView } = require('../views');

// httpOnly keeps the session away from JavaScript; sameSite stops other websites from using it.
const cookieOptions = { httpOnly: true, sameSite: 'lax', secure: env.isProduction, path: '/' };

async function login(req, res) {
  const { email, password } = req.valid.body;
  const user = await authService.signIn(email, password);
  res.cookie(COOKIE_NAME, authService.createSessionToken(user), {
    ...cookieOptions,
    maxAge: authService.SESSION_HOURS * 60 * 60 * 1000,
  });
  res.json({ user: userView(user) });
}

function logout(req, res) {
  res.clearCookie(COOKIE_NAME, cookieOptions);
  res.status(204).end();
}

// Guests get { user: null }, so the frontend knows which buttons to show
function me(req, res) {
  res.json({ user: req.user ? userView(req.user) : null });
}

module.exports = { login, logout, me };
