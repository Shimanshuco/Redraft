// Connecting a LinkedIn account (OAuth 2.0):
// connect -> the person agrees on linkedin.com -> LinkedIn sends them back to callback.
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const Destination = require('../models/destinationModel');
const ErrorLog = require('../models/errorLogModel');
const linkedin = require('../services/linkedinClient');
const AppError = require('../utils/AppError');
const { encrypt } = require('../utils/crypto');

const backToApp = (res, result) => res.redirect(`${env.mainClientUrl}/destinations?linkedin=${result}`);

function connect(req, res) {
  const kind = req.query.kind === 'organization' ? 'organization' : 'member';
  if (!env.hasLinkedIn) throw new AppError(409, 'LinkedIn is not set up. Add the client id and secret to backend/.env.');
  if (kind === 'organization' && !env.LINKEDIN_ENABLE_ORGANIZATIONS) {
    throw new AppError(409, 'Company Pages are turned off. LinkedIn has to approve the Community Management API first.');
  }
  // The signed state proves that the answer belongs to a request this user started
  const state = jwt.sign({ sub: req.user.id, kind }, env.JWT_SECRET, { expiresIn: '10m', audience: 'linkedin' });
  res.json({ url: linkedin.getAuthorizationUrl(kind, state) });
}

async function callback(req, res) {
  let state;
  try {
    state = jwt.verify(String(req.query.state || ''), env.JWT_SECRET, { audience: 'linkedin' });
  } catch {
    return backToApp(res, 'expired');
  }
  if (state.sub !== req.user.id) return backToApp(res, 'expired');
  if (typeof req.query.code !== 'string') return backToApp(res, 'cancelled');

  try {
    const { token, expiresAt } = await linkedin.exchangeCode(req.query.code);
    const accounts = state.kind === 'member'
      ? [await linkedin.getMember(token)]
      : await linkedin.getOrganizations(token);
    if (!accounts.length) return backToApp(res, 'no_pages');

    for (const account of accounts) {
      await Destination.saveConnection({
        ...account,
        type: state.kind,
        encryptedToken: encrypt(token),
        expiresAt,
        connectedBy: req.user.id,
      });
    }
    return backToApp(res, 'connected');
  } catch (error) {
    await ErrorLog.record('linkedin', error, { userId: req.user.id });
    return backToApp(res, 'failed');
  }
}

module.exports = { connect, callback };
