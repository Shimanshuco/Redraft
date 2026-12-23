const ErrorLog = require('../models/errorLogModel');
const AppError = require('../utils/AppError');

const notFound = (req) => {
  throw new AppError(404, `There is nothing at ${req.method} ${req.path}.`);
};

// Errors that PostgreSQL raises and we can explain
const DATABASE_MESSAGES = {
  23505: [409, 'This entry already exists.'],
  23503: [409, 'This entry is connected to other data.'],
  23514: [422, 'One of the values is not allowed.'],
};

// Express recognises an error handler by its four parameters, so "next" has to stay.
// eslint-disable-next-line no-unused-vars
async function errorHandler(error, req, res, next) {
  if (error instanceof AppError) {
    return res.status(error.status).json({ error: { message: error.message, code: error.code, fields: error.fields } });
  }
  if (DATABASE_MESSAGES[error.code]) {
    const [status, message] = DATABASE_MESSAGES[error.code];
    return res.status(status).json({ error: { message } });
  }
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { message: 'The request is not valid JSON.' } });
  }
  if (error.type === 'entity.too.large') {
    return res.status(413).json({ error: { message: 'The request is too large.' } });
  }

  // Unexpected: keep the details for us and show the user a neutral message
  console.error(error);
  await ErrorLog.record('server', error, { method: req.method, path: req.path, userId: req.user?.id });
  return res.status(500).json({ error: { message: 'Something went wrong on the server. It has been written to the error log.' } });
}

module.exports = { notFound, errorHandler };
