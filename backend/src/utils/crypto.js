const crypto = require('node:crypto');
const env = require('../config/env');

const key = Buffer.from(env.ENCRYPTION_KEY, 'hex');

// AES-256-GCM. Stored as iv.tag.data so everything needed to decrypt stays together.
function encrypt(plainText) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const data = Buffer.concat([cipher.update(plainText, 'utf8'), cipher.final()]);
  return [iv, cipher.getAuthTag(), data].map((part) => part.toString('base64')).join('.');
}

function decrypt(stored) {
  const [iv, tag, data] = stored.split('.').map((part) => Buffer.from(part, 'base64'));
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(data), decipher.final()]).toString('utf8');
}

const sha256 = (text) => crypto.createHash('sha256').update(text).digest('hex');

// Compares secrets without leaking, through timing, how many characters matched.
const safeEqual = (a, b) => crypto.timingSafeEqual(Buffer.from(sha256(a)), Buffer.from(sha256(b)));

module.exports = { encrypt, decrypt, sha256, safeEqual };
