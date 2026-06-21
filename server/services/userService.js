/**
 * services/userService.js — Business logic for user profile management.
 *
 * Rules for this file:
 *  ✅  Orchestrates userRepository calls.
 *  ✅  Owns all security decisions for profile changes (field whitelist,
 *      old-password verification, hashing of new passwords).
 *  ❌  No req / res / next — throw Errors with .statusCode instead.
 *  ❌  No raw Mongoose queries — always go through userRepository.
 *
 * Three operations:
 *   getProfile(userId)                        → sanitised user object
 *   updateProfile(userId, fields)             → update username/phone/avatarUrl
 *   changePassword(userId, old, new)          → verify old hash, store new hash
 */

'use strict';

const bcrypt   = require('bcrypt');
const userRepo = require('../repositories/userRepository');

const SALT_ROUNDS = 12;

// ─── Helpers ──────────────────────────────────────────────────────────────────

const { NotFoundError, ValidationError, ConflictError } = require('../middleware/AppError');

// ─── getProfile ───────────────────────────────────────────────────────────────

/**
 * Fetch and return the authenticated user's sanitised profile.
 *
 * @param {string} userId
 * @returns {Promise<User>}
 */
const getProfile = async (userId) => {
  const user = await userRepo.findById(userId);
  if (!user) throw new NotFoundError('User not found.');
  return user;
};

// ─── updateProfile ────────────────────────────────────────────────────────────

/**
 * Update mutable profile fields: username, phone, avatarUrl.
 * Email and password changes are handled by dedicated operations.
 *
 * Enforces:
 *  - Username uniqueness (if changing it, check no one else owns the new value)
 *  - Minimum length guard for username (mirrors schema, caught here for a
 *    clear 400 before hitting Mongoose)
 *
 * @param {string} userId
 * @param {{ username?: string, phone?: string, avatarUrl?: string }} fields
 * @returns {Promise<User>}
 */
const updateProfile = async (userId, fields) => {
  const { username, phone, avatarUrl } = fields;

  // Guard: username uniqueness (only when the caller is actually changing it)
  if (username !== undefined) {
    if (username.trim().length < 3) {
      throw new ValidationError('Username must be at least 3 characters.');
    }

    const existing = await userRepo.findByUsername(username);
    // Allow the update if the matched document belongs to this same user
    if (existing && existing._id.toString() !== userId) {
      throw new ConflictError('That username is already taken.');
    }
  }

  const updated = await userRepo.updateById(userId, { username, phone, avatarUrl });
  if (!updated) throw new NotFoundError('User not found.');

  return updated;
};

// ─── changePassword ───────────────────────────────────────────────────────────

/**
 * Change a user's password after verifying their current one.
 *
 * Steps:
 *  1. Load the user WITH passwordHash (it's hidden by default)
 *  2. Verify oldPassword against the stored hash → 400 if mismatch
 *  3. Reject if newPassword is the same as oldPassword
 *  4. Hash newPassword and persist via the dedicated repository method
 *  5. Return the updated sanitised profile
 *
 * @param {string} userId
 * @param {string} oldPassword — plaintext current password
 * @param {string} newPassword — plaintext desired new password
 * @returns {Promise<User>}
 */
const changePassword = async (userId, oldPassword, newPassword) => {
  // 1. Load hash explicitly
  const user = await userRepo.findById(userId, /* withPassword */ true);
  if (!user) throw new NotFoundError('User not found.');

  // 2. Verify old password
  const isMatch = await user.comparePassword(oldPassword);
  if (!isMatch) {
    throw new ValidationError('Old password is incorrect.');
  }

  // 3. Prevent pointless no-op
  const isSame = await bcrypt.compare(newPassword, user.passwordHash);
  if (isSame) {
    throw new ValidationError('New password must differ from the current password.');
  }

  // 4. Hash and persist — NEVER pass plaintext to the repository
  const passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
  const updated = await userRepo.updatePasswordHash(userId, passwordHash);

  return updated;
};

// ─── Exports ─────────────────────────────────────────────────────────────────

module.exports = { getProfile, updateProfile, changePassword };
