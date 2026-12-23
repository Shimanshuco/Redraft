const AppError = require('../utils/AppError');

// validate({ body: schema, params: schema }) puts the checked values in req.valid
const validate = (schemas) => (req, res, next) => {
  req.valid = {};
  const fields = {};
  for (const [part, schema] of Object.entries(schemas)) {
    const result = schema.safeParse(req[part] ?? {});
    if (result.success) {
      req.valid[part] = result.data;
    } else {
      result.error.issues.forEach((issue) => {
        fields[issue.path[0] ?? part] ??= issue.message;
      });
    }
  }
  if (Object.keys(fields).length) {
    throw new AppError(422, 'Please check the highlighted fields.', { code: 'VALIDATION', fields });
  }
  next();
};

module.exports = validate;
