/**
 * services/authService.js — Business logic for authentication.
 *
 * Rules for this file:
 *  ✅  Orchestrates userRepository calls.
 *  ✅  Owns all security decisions (hashing, token generation).
 *  ❌  No req / res / next — throw plain Error objects instead.
 *  ❌  No raw Mongoose queries — always go through userRepository.
 *
 * Errors thrown here carry a `statusCode` property so the controller
 * can forward it to the HTTP response without any extra mapping.
 */

'use strict';

const bcrypt    = require('bcrypt');
const jwt       = require('jsonwebtoken');
const jwtConfig = require('../config/jwt');
const userRepo  = require('../repositories/userRepository');

const SALT_ROUNDS = 12; // ≥ 10 as required; 12 is a reasonable 2024 default

// ─── Helpers ──────────────────────────────────────────────────────────────────

const { ConflictError, UnauthorizedError, AppError } = require('../middleware/AppError');

/**
 * Sign a JWT containing only the userId.
 * Sensitive data (email, roles, etc.) must NEVER appear in the payload.
 *
 * @param {string} userId — Mongoose document _id as a string
 * @returns {string} signed JWT
 */
const signToken = (userId) => {
  if (!jwtConfig.secret) {
    throw new AppError('JWT_SECRET is not configured.', 500);
  }
  return jwt.sign(
    { userId },               // payload — userId only, nothing sensitive
    jwtConfig.secret,
    { expiresIn: jwtConfig.expiresIn }
  );
};

// ─── Register ─────────────────────────────────────────────────────────────────

/**
 * Register a new user.
 *
 * Steps:
 *  1. Guard against duplicate email
 *  2. Guard against duplicate username
 *  3. Hash the plaintext password
 *  4. Persist the new user (passwordHash only — never plaintext)
 *  5. Return the sanitised user document (no passwordHash)
 *
 * @param {{ username: string, email: string, password: string, phone?: string, avatarUrl?: string }} dto
 * @returns {Promise<{ user: User, token: string }>}
 */
const register = async ({ username, email, password, phone, avatarUrl }) => {
  // 1. Duplicate email check
  const emailExists = await userRepo.findByEmail(email);
  if (emailExists) {
    throw new ConflictError('An account with that email already exists.');
  }

  // 2. Duplicate username check
  const usernameExists = await userRepo.findByUsername(username);
  if (usernameExists) {
    throw new ConflictError('That username is already taken.');
  }

  // 3. Hash — bcrypt.hash is intentionally slow (work factor = SALT_ROUNDS)
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  // 4. Persist — pass the hash, never the raw password
  const user = await userRepo.create({
    username,
    email,
    passwordHash,
    phone     : phone     || null,
    avatarUrl : avatarUrl || null,
  });

  // 5. Issue token so the client is logged-in immediately after signup
  const token = signToken(user._id.toString());

  return { user, token };
};

// ─── Login ────────────────────────────────────────────────────────────────────

/**
 * Authenticate a user by email + password.
 *
 * Steps:
 *  1. Find user by email, explicitly loading passwordHash
 *  2. Verify the candidate password against the stored hash
 *  3. Return the sanitised user document and a fresh JWT
 *
 * Both "user not found" and "wrong password" return the same generic
 * message to prevent user-enumeration attacks.
 *
 * @param {{ email: string, password: string }} dto
 * @returns {Promise<{ user: User, token: string }>}
 */
const login = async ({ email, password }) => {
  // 1. Load user WITH the hash (excluded by default)
  const user = await userRepo.findByEmail(email, /* withPassword */ true);

  // 2. Unified error for both "no such user" and "wrong password"
  const INVALID = new UnauthorizedError('Invalid email or password.');

  if (!user) throw INVALID;

  const isMatch = await user.comparePassword(password);
  if (!isMatch) throw INVALID;

  // 3. Sign a fresh token
  const token = signToken(user._id.toString());

  // Strip passwordHash before returning (toJSON transform handles this,
  // but call toObject() explicitly to be deterministic)
  const safeUser = user.toObject();

  return { user: safeUser, token };
};

// ─── Exports ─────────────────────────────────────────────────────────────────

module.exports = { register, login };
