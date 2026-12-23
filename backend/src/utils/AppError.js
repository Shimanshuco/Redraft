// An error we expect and want to explain to the user, e.g. "This post was already added".
class AppError extends Error {
  constructor(status, message, { code, fields } = {}) {
    super(message);
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

module.exports = AppError;
