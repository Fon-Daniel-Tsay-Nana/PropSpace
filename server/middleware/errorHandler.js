/**
 * middleware/errorHandler.js — Central Express error-handling middleware.
 *
 * This is the SINGLE place where all thrown errors are translated into
 * HTTP responses. Controllers and services just throw; they never pick
 * status codes themselves.
 *
 * Handled error sources:
 *  1. Our own AppError subclasses (ValidationError, ForbiddenError, etc.)
 *  2. Mongoose ValidationError   → 400 with per-field messages
 *  3. Mongoose CastError         → 400 (invalid ObjectId in URL param)
 *  4. MongoDB duplicate-key (11000) → 409 with the conflicting field name
 *  5. JWT errors                 → 401 (belt-and-suspenders; authMiddleware
 *                                        normally catches these first)
 *  6. All other errors           → 500 (logs full stack, sends generic message)
 *
 * Mount AFTER all routes in app.js:
 *   app.use(errorHandler);
 */

'use strict';

const { AppError } = require('./AppError');

// ─── Normalise third-party / Mongoose errors ──────────────────────────────────

/**
 * Convert a Mongoose ValidationError into a 400 AppError whose message
 * lists every failing field on one line.
 */
const handleMongooseValidationError = (err) => {
  const messages = Object.values(err.errors)
    .map((e) => e.message)
    .join('; ');
  const appErr = new AppError(`Validation failed: ${messages}`, 400);
  appErr.isOperational = true;
  return appErr;
};

/**
 * Convert a Mongoose CastError (e.g. invalid ObjectId in a URL param)
 * into a 400 AppError.
 */
const handleCastError = (err) => {
  const appErr = new AppError(
    `Invalid value "${err.value}" for field "${err.path}".`,
    400
  );
  appErr.isOperational = true;
  return appErr;
};

/**
 * Convert a MongoDB duplicate-key error (code 11000) into a 409 AppError.
 * Extracts the field name from the error message so the response is helpful.
 */
const handleDuplicateKeyError = (err) => {
  // keyValue is available in modern MongoDB drivers
  const field = err.keyValue ? Object.keys(err.keyValue)[0] : 'field';
  const value = err.keyValue ? Object.values(err.keyValue)[0] : '';
  const appErr = new AppError(
    `Duplicate value: "${value}" is already in use for ${field}.`,
    409
  );
  appErr.isOperational = true;
  return appErr;
};

/** Map JWT library error names to 401 AppErrors. */
const handleJwtError = () =>
  new AppError('Invalid token. Please log in again.', 401);

const handleJwtExpiredError = () =>
  new AppError('Your session has expired. Please log in again.', 401);

// ─── Error handler middleware ─────────────────────────────────────────────────

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, _next) => {
  // Normalise known third-party error shapes into our AppError format
  let error = err;

  if (err.name === 'ValidationError' && err.errors) {
    error = handleMongooseValidationError(err);
  } else if (err.name === 'CastError') {
    error = handleCastError(err);
  } else if (err.code === 11000) {
    error = handleDuplicateKeyError(err);
  } else if (err.name === 'JsonWebTokenError') {
    error = handleJwtError();
  } else if (err.name === 'TokenExpiredError') {
    error = handleJwtExpiredError();
  }

  // Operational errors: expected, safe to send details to the client
  if (error.isOperational) {
    const body = { success: false, message: error.message };

    // Include per-field Zod errors when present (ValidationError from validate middleware)
    if (Array.isArray(error.errors) && error.errors.length > 0) {
      body.errors = error.errors;
    }

    return res.status(error.statusCode).json(body);
  }

  // Programmer / unknown errors: log everything, send generic message
  console.error('💥 UNEXPECTED ERROR:', err);
  return res.status(500).json({
    success: false,
    message: 'Something went wrong. Please try again later.',
  });
};

module.exports = errorHandler;
