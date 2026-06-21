/**
 * middleware/authMiddleware.js — JWT-based route protection.
 *
 * Rules for this file:
 *  ✅  Reads and verifies the Bearer token from the Authorization header.
 *  ✅  Attaches { userId } to req.user on success and calls next().
 *  ❌  No business logic — does not fetch the full user document.
 *      (Controllers/services that need the full profile call userRepository.)
 *
 * Usage:
 *   const { protect } = require('../middleware/authMiddleware');
 *   router.get('/me', protect, authController.me);
 */

'use strict';

const jwt       = require('jsonwebtoken');
const jwtConfig = require('../config/jwt');

// ─── protect ─────────────────────────────────────────────────────────────────

/**
 * Express middleware that enforces JWT authentication.
 *
 * Expects:
 *   Authorization: Bearer <token>
 *
 * On success  → sets req.user = { userId: string } and calls next().
 * On failure  → responds 401 with a descriptive message; never calls next().
 *
 * @type {import('express').RequestHandler}
 */
const protect = (req, res, next) => {
  // 1. Extract the Authorization header
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({
      success: false,
      message: 'Authorization header is missing. Please log in.',
    });
  }

  // 2. Validate "Bearer <token>" format
  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0].toLowerCase() !== 'bearer' || !parts[1]) {
    return res.status(401).json({
      success: false,
      message: 'Malformed Authorization header. Expected: Bearer <token>',
    });
  }

  const token = parts[1];

  // 3. Verify signature and expiry
  try {
    const decoded = jwt.verify(token, jwtConfig.secret);

    // 4. Attach only userId — nothing sensitive leaks further into the stack
    req.user = { userId: decoded.userId };

    return next();
  } catch (err) {
    // Distinguish expiry from any other JWT error for better client UX
    const message =
      err.name === 'TokenExpiredError'
        ? 'Your session has expired. Please log in again.'
        : 'Invalid token. Please log in again.';

    return res.status(401).json({ success: false, message });
  }
};

// ─── Exports ─────────────────────────────────────────────────────────────────

module.exports = { protect };
