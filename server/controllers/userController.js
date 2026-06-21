/**
 * controllers/userController.js — HTTP handlers for user profile endpoints.
 *
 * Rules for this file:
 *  ✅  Parse req.body / req.user; validate required fields are present.
 *  ✅  Call userService and shape the HTTP response.
 *  ❌  No business logic — no hashing, no DB queries, no uniqueness checks.
 *  ❌  No direct model or repository imports.
 *
 * All routes here are protected — req.user.userId is set by authMiddleware.
 *
 * Response envelope:
 *   success: true  → { success: true,  data: { user } }
 *   success: false → { success: false, message: "..." }
 */

'use strict';

const userService = require('../services/userService');



// ─── GET /api/users/me ────────────────────────────────────────────────────────

/**
 * Return the authenticated user's profile (no passwordHash).
 *
 * Responses:
 *   200 OK        — { success: true, data: { user } }
 *   404 Not Found — token valid but user deleted from DB
 */
const getMe = async (req, res, next) => {
  try {
    const user = await userService.getProfile(req.user.userId);
    return res.status(200).json({ success: true, data: { user } });
  } catch (err) {
    return next(err);
  }
};

// ─── PUT /api/users/me ────────────────────────────────────────────────────────

/**
 * Update the authenticated user's mutable profile fields.
 * Only username, phone, and avatarUrl are accepted — email and password
 * are intentionally excluded and will be silently ignored if sent.
 *
 * Required body: at least one of { username, phone, avatarUrl }
 *
 * Responses:
 *   200 OK         — { success: true, data: { user } }
 *   400 Bad Request — no recognised fields provided
 *   409 Conflict   — new username already taken
 */
const updateMe = async (req, res, next) => {
  const { username, phone, avatarUrl } = req.body;

  try {
    const user = await userService.updateProfile(req.user.userId, {
      username,
      phone,
      avatarUrl,
    });
    return res.status(200).json({ success: true, data: { user } });
  } catch (err) {
    return next(err);
  }
};

// ─── PUT /api/users/me/password ───────────────────────────────────────────────

/**
 * Change the authenticated user's password.
 *
 * Required body: { oldPassword, newPassword }
 *
 * Responses:
 *   200 OK         — { success: true, data: { user } }
 *   400 Bad Request — missing fields, oldPassword mismatch, or same-password
 *   500 Server Error
 */
const changePassword = async (req, res, next) => {
  const { oldPassword, newPassword } = req.body;

  try {
    const user = await userService.changePassword(
      req.user.userId,
      oldPassword,
      newPassword
    );
    return res.status(200).json({ success: true, data: { user } });
  } catch (err) {
    return next(err);
  }
};

// ─── Exports ─────────────────────────────────────────────────────────────────

module.exports = { getMe, updateMe, changePassword };
