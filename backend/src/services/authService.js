const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { createClient } = require('@supabase/supabase-js');
const env = require('../config/env');
const User = require('../models/userModel');
const AppError = require('../utils/AppError');

const SESSION_HOURS = 8;
// Compared against when the email is unknown, so both cases take the same time
const DUMMY_HASH = bcrypt.hashSync('no-such-user', 12);

// A new client for each call, because the client remembers the last person who signed in.
const supabase = (key) =>
  createClient(env.SUPABASE_URL, key, { auth: { persistSession: false, autoRefreshToken: false } });

async function checkWithSupabase(email, password) {
  const { data, error } = await supabase(env.SUPABASE_ANON_KEY).auth.signInWithPassword({ email, password });
  if (error) {
    if (error.status >= 400 && error.status < 500 && error.status !== 429) return null;
    throw new AppError(503, 'The sign in service is not available right now. Try again in a minute.');
  }
  const user = await User.findByEmail(email);
  return user && user.auth_user_id === data.user.id ? user : null;
}

async function checkWithLocalPassword(email, password) {
  const user = await User.findByEmail(email);
  const matches = await bcrypt.compare(password, user?.password_hash || DUMMY_HASH);
  return user && matches ? user : null;
}

async function signIn(email, password) {
  const user = env.useSupabaseAuth
    ? await checkWithSupabase(email, password)
    : await checkWithLocalPassword(email, password);

  if (!user) throw new AppError(401, 'The email or password is not correct.');
  if (!user.is_active) throw new AppError(403, 'This account is turned off. Ask an administrator to turn it on.');
  return user;
}

async function createAccount({ name, email: rawEmail, password, role }) {
  const email = rawEmail.toLowerCase();
  if (await User.findByEmail(email)) throw new AppError(409, 'A user with this email already exists.');

  if (!env.useSupabaseAuth) {
    return User.create({ name, email, role, passwordHash: await bcrypt.hash(password, 12) });
  }

  const admin = supabase(env.SUPABASE_SERVICE_ROLE_KEY).auth.admin;
  const { data, error } = await admin.createUser({ email, password, email_confirm: true });
  if (error) throw new AppError(error.status === 422 ? 409 : 502, `Supabase could not create the user: ${error.message}`);
  try {
    return await User.create({ name, email, role, authUserId: data.user.id });
  } catch (failure) {
    await admin.deleteUser(data.user.id);
    throw failure;
  }
}

const createSessionToken = (user) =>
  jwt.sign({ sub: user.id }, env.JWT_SECRET, { expiresIn: `${SESSION_HOURS}h`, audience: 'session' });

const readSessionToken = (token) => jwt.verify(token, env.JWT_SECRET, { audience: 'session' }).sub;

module.exports = { signIn, createAccount, createSessionToken, readSessionToken, SESSION_HOURS };
