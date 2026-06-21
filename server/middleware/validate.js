/**
 * middleware/validate.js — Zod-powered request-body validation middleware factory.
 *
 * Usage:
 *   const validate       = require('../middleware/validate');
 *   const { registerSchema } = require('../middleware/schemas/authSchemas');
 *
 *   router.post('/register', validate(registerSchema), authController.register);
 *
 * On success:
 *   - req.body is REPLACED with the Zod-parsed (coerced + stripped) output,
 *     so controllers always receive clean, typed data.
 *   - next() is called and the request continues.
 *
 * On failure:
 *   - next() is called with a ValidationError whose `errors` array contains
 *     one object per failing field: { field, message }.
 *   - The central errorHandler returns 400 with { success: false, message, errors }.
 *   - The request never reaches the controller or service layer.
 */

'use strict';

const { ValidationError } = require('./AppError');

/**
 * @param {import('zod').ZodSchema} schema — A Zod schema to validate req.body against
 * @returns {import('express').RequestHandler}
 */
const validate = (schema) => (req, _res, next) => {
  const result = schema.safeParse(req.body);

  if (!result.success) {
    // Map Zod's flat issue list to { field, message } pairs
    const errors = result.error.issues.map((issue) => ({
      field  : issue.path.join('.') || 'body',
      message: issue.message,
    }));

    const err = new ValidationError('Validation failed. Please check the fields below.');
    err.errors = errors; // attach the structured array for the error handler
    return next(err);
  }

  // Replace req.body with the parsed output (Zod strips unknown keys,
  // coerces types, and trims strings where the schema specifies)
  req.body = result.data;
  return next();
};

module.exports = validate;
