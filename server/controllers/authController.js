/**
 * controllers/authController.js — HTTP handlers for authentication endpoints.
 *
 * Rules for this file:
 *  ✅  Parse req.body and validate required fields are present.
 *  ✅  Call authService and translate its result into an HTTP response.
 *  ✅  Map service errors (via statusCode) to the correct HTTP status.
 *  ❌  No business logic — no hashing, no DB queries, no token signing.
 *  ❌  No direct model imports.
 *
 * Response envelope:
 *   success: true  → { success: true,  data: { user, token } }
 *   success: false → { success: false, message: "..." }
 */

'use strict';

const authService = require('../services/authService');
const userRepo    = require('../repositories/userRepository');

const { ValidationError, NotFoundError } = require('../middleware/AppError');

// ─── POST /api/auth/register ──────────────────────────────────────────────────

/**
 * Register a new PropSpace user.
 *
 * Required body: { username, email, password }
 * Optional body: { phone, avatarUrl }
 *
 * Responses:
 *   201 Created       — { success: true, data: { user, token } }
 *   400 Bad Request   — missing required fields
 *   409 Conflict      — email or username already in use
 *   500 Server Error  — unexpected failure
 */
const register = async (req, res, next) => {
  const { username, email, password, phone, avatarUrl } = req.body;

  // ── Field presence check (controller's only validation responsibility) ──
  if (!username || !email || !password) {
    return next(new ValidationError('username, email, and password are required.'));
  }

  // ── Basic password length guard (business rules live in service, but
  //    this saves a round-trip for obviously invalid input) ──────────────
  if (password.length < 8) {
    return next(new ValidationError('Password must be at least 8 characters.'));
  }

  try {
    const { user, token } = await authService.register({
      username,
      email,
      password,
      phone,
      avatarUrl,
    });

    return res.status(201).json({
      success: true,
      data: { user, token },
    });
  } catch (err) {
    return next(err);
  }
};

// ─── POST /api/auth/login ─────────────────────────────────────────────────────

/**
 * Authenticate an existing user.
 *
 * Required body: { email, password }
 *
 * Responses:
 *   200 OK            — { success: true, data: { user, token } }
 *   400 Bad Request   — missing required fields
 *   401 Unauthorized  — invalid credentials
 *   500 Server Error  — unexpected failure
 */
const login = async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return next(new ValidationError('email and password are required.'));
  }

  try {
    const { user, token } = await authService.login({ email, password });

    return res.status(200).json({
      success: true,
      data: { user, token },
    });
  } catch (err) {
    return next(err);
  }
};

// ─── GET /api/auth/me ────────────────────────────────────────────────────────

/**
 * Return the currently authenticated user's profile.
 *
 * Requires: protect middleware (sets req.user.userId from a valid JWT).
 * passwordHash is never returned — the repository omits it by default
 * and the model's toJSON transform strips it even if somehow selected.
 *
 * Responses:
 *   200 OK          — { success: true, data: { user } }
 *   401 Unauthorized — handled upstream by the protect middleware
 *   404 Not Found   — userId in token no longer exists in the DB
 *   500 Server Error — unexpected failure
 */
const me = async (req, res, next) => {
  try {
    const user = await userRepo.findById(req.user.userId);

    if (!user) {
      return next(new NotFoundError('User not found. The account may have been deleted.'));
    }

    return res.status(200).json({
      success: true,
      data: { user },
    });
  } catch (err) {
    return next(err);
  }
};

// ─── Exports ─────────────────────────────────────────────────────────────────

module.exports = { register, login, me };
