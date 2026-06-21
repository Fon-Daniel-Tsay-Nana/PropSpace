/**
 * repositories/userRepository.js — Data-access layer for the User model.
 *
 * Rules for this file:
 *  ✅  Raw Mongoose queries only.
 *  ❌  No business logic (no hashing, no token generation, no validation).
 *  ❌  No req / res / next — this layer is framework-agnostic.
 *
 * Every method that needs to read passwordHash must opt-in explicitly
 * with .select('+passwordHash') because the field is hidden by default.
 */

'use strict';

const User = require('../models/User');

// ─── Read ─────────────────────────────────────────────────────────────────────

/**
 * Find a user by email address (case-insensitive — email is stored lowercase).
 * Does NOT return passwordHash unless `withPassword` is true.
 *
 * @param {string}  email
 * @param {boolean} [withPassword=false]
 * @returns {Promise<User|null>}
 */
const findByEmail = (email, withPassword = false) => {
  const query = User.findOne({ email: email.toLowerCase().trim() });
  return withPassword ? query.select('+passwordHash') : query;
};

/**
 * Find a user by username (exact match, trimmed).
 *
 * @param {string} username
 * @returns {Promise<User|null>}
 */
const findByUsername = (username) =>
  User.findOne({ username: username.trim() });

/**
 * Find a user by their Mongoose _id.
 * Does NOT return passwordHash unless `withPassword` is true.
 *
 * @param {string}  id
 * @param {boolean} [withPassword=false]
 * @returns {Promise<User|null>}
 */
const findById = (id, withPassword = false) => {
  const query = User.findById(id);
  return withPassword ? query.select('+passwordHash') : query;
};

// ─── Write ────────────────────────────────────────────────────────────────────

/**
 * Persist a new user document.
 * Caller is responsible for passing an already-hashed `passwordHash`.
 *
 * @param {{ username: string, email: string, passwordHash: string, phone?: string, avatarUrl?: string }} data
 * @returns {Promise<User>}
 */
const create = (data) => User.create(data);

/**
 * Update allowed profile fields for a user by id.
 * Only the fields explicitly listed in `allowedUpdates` may be changed here.
 * Email and passwordHash are intentionally excluded — they have dedicated paths.
 *
 * Returns the updated document (passwordHash excluded via select: false).
 *
 * @param {string} id
 * @param {{ username?: string, phone?: string, avatarUrl?: string }} fields
 * @returns {Promise<User|null>}
 */
const updateById = (id, fields) => {
  const allowedUpdates = {};
  const permitted = ['username', 'phone', 'avatarUrl'];

  for (const key of permitted) {
    if (fields[key] !== undefined) allowedUpdates[key] = fields[key];
  }

  return User.findByIdAndUpdate(
    id,
    { $set: allowedUpdates },
    { new: true, runValidators: true } // runValidators re-applies schema rules
  );
};

/**
 * Overwrite the passwordHash for a user.
 * Caller MUST pass an already-bcrypt-hashed value — never plaintext.
 *
 * @param {string} id
 * @param {string} passwordHash — bcrypt hash produced by the service layer
 * @returns {Promise<User|null>}
 */
const updatePasswordHash = (id, passwordHash) =>
  User.findByIdAndUpdate(
    id,
    { $set: { passwordHash } },
    { new: true }
  );

// ─── Exports ─────────────────────────────────────────────────────────────────

module.exports = {
  findByEmail,
  findByUsername,
  findById,
  create,
  updateById,
  updatePasswordHash,
};
