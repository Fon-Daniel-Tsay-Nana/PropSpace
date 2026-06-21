/**
 * middleware/AppError.js — Custom operational error hierarchy.
 *
 * All application errors thrown from services (and anywhere else)
 * should be instances of one of these classes so the central
 * errorHandler middleware can map them to the correct HTTP status
 * code without any controller needing to know about status numbers.
 *
 * Usage:
 *   const { NotFoundError, ForbiddenError } = require('../middleware/AppError');
 *   throw new NotFoundError('Property not found.');
 *   throw new ForbiddenError('You do not own this property.');
 *
 * The `isOperational` flag distinguishes expected domain errors
 * (safe to send to the client) from unexpected programmer errors
 * (should produce a generic 500 and be logged fully).
 */

'use strict';

// ─── Base ─────────────────────────────────────────────────────────────────────

class AppError extends Error {
  /**
   * @param {string} message     — Human-readable description sent to the client
   * @param {number} statusCode  — HTTP status code (4xx / 5xx)
   */
  constructor(message, statusCode) {
    super(message);
    this.name       = this.constructor.name;
    this.statusCode = statusCode;
    this.isOperational = true; // expected domain error — safe to surface
    Error.captureStackTrace(this, this.constructor);
  }
}

// ─── Concrete error types ─────────────────────────────────────────────────────

/**
 * 400 — malformed input, missing fields, business-rule violation.
 *
 * @param {string}   message        — Summary message
 * @param {Array<{ field: string, message: string }>} [errors] — Per-field detail (from Zod)
 */
class ValidationError extends AppError {
  constructor(message = 'Invalid input.', errors = []) {
    super(message, 400);
    this.errors = errors; // structured per-field array, may be empty
  }
}

/** 401 — missing or invalid authentication credentials */
class UnauthorizedError extends AppError {
  constructor(message = 'Authentication required.') {
    super(message, 401);
  }
}

/** 403 — authenticated but not permitted to perform this action */
class ForbiddenError extends AppError {
  constructor(message = 'You do not have permission to perform this action.') {
    super(message, 403);
  }
}

/** 404 — resource does not exist */
class NotFoundError extends AppError {
  constructor(message = 'Resource not found.') {
    super(message, 404);
  }
}

/** 409 — uniqueness / conflict violation */
class ConflictError extends AppError {
  constructor(message = 'A conflict occurred.') {
    super(message, 409);
  }
}

// ─── Exports ─────────────────────────────────────────────────────────────────

module.exports = {
  AppError,
  ValidationError,
  UnauthorizedError,
  ForbiddenError,
  NotFoundError,
  ConflictError,
};
