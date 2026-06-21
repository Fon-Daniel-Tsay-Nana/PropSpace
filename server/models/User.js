/**
 * models/User.js — Mongoose schema and model for PropSpace users.
 *
 * Security rules enforced here:
 *  - Plaintext passwords are NEVER stored. The consuming service layer
 *    must hash the password with bcrypt before calling User.create() or
 *    user.save(). This model only stores the resulting `passwordHash`.
 *  - `passwordHash` is excluded from all query results by default
 *    via `select: false`, so it is never accidentally leaked in API
 *    responses. To read it explicitly use:
 *      User.findOne({ email }).select('+passwordHash')
 *  - Email is normalised to lowercase before saving via a setter.
 *
 * Instance methods:
 *  - comparePassword(candidate) → Promise<boolean>
 *      Uses bcrypt.compare so the raw candidate is never stored and
 *      the comparison is timing-attack resistant.
 */

'use strict';

const mongoose = require('mongoose');
const bcrypt   = require('bcrypt');

// ─── Schema ──────────────────────────────────────────────────────────────────

const userSchema = new mongoose.Schema(
  {
    username: {
      type     : String,
      required : [true, 'Username is required'],
      unique   : true,
      trim     : true,
      minlength: [3,  'Username must be at least 3 characters'],
      maxlength: [30, 'Username must be at most 30 characters'],
    },

    email: {
      type     : String,
      required : [true, 'Email is required'],
      unique   : true,
      lowercase: true,   // normalise before save
      trim     : true,
      match    : [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        'Please provide a valid email address',
      ],
    },

    /**
     * NEVER set this field to a plaintext password.
     * The service layer must bcrypt.hash() the candidate first.
     * select: false ensures this field is omitted from all query
     * results unless explicitly requested with .select('+passwordHash').
     */
    passwordHash: {
      type    : String,
      required: [true, 'Password hash is required'],
      select  : false,
    },

    phone: {
      type   : String,
      trim   : true,
      default: null,
    },

    avatarUrl: {
      type   : String,
      trim   : true,
      default: null,
    },
  },
  {
    // Automatically manages createdAt and updatedAt timestamps
    timestamps: true,

    // Strip __v from JSON responses
    versionKey: false,

    // Remove internal fields when serialising to JSON/Object
    toJSON  : { virtuals: true, transform: _stripSensitive },
    toObject: { virtuals: true, transform: _stripSensitive },
  }
);

// ─── Serialisation transform ──────────────────────────────────────────────────
// Called automatically by .toJSON() / .toObject() — removes passwordHash even
// if it was explicitly selected, so it cannot slip into a response body.
function _stripSensitive(_doc, ret) {
  delete ret.passwordHash;
  delete ret._id;   // expose only the virtual `id` (string form)
  return ret;
}

// ─── Indexes ─────────────────────────────────────────────────────────────────
// The unique: true options above create indexes automatically.
// Add any additional compound indexes below if needed.
userSchema.index({ email: 1 });
userSchema.index({ username: 1 });

// ─── Instance Methods ─────────────────────────────────────────────────────────

/**
 * comparePassword(candidate) → Promise<boolean>
 *
 * Compares a plaintext candidate string against the stored bcrypt hash.
 * Must be called on a document retrieved with .select('+passwordHash').
 *
 * @param {string} candidate - The plaintext password to verify.
 * @returns {Promise<boolean>} true if the candidate matches, false otherwise.
 *
 * @example
 *   const user = await User.findOne({ email }).select('+passwordHash');
 *   const isMatch = await user.comparePassword(req.body.password);
 */
userSchema.methods.comparePassword = async function comparePassword(candidate) {
  if (!this.passwordHash) {
    throw new Error(
      'passwordHash is not loaded. Use .select(\'+passwordHash\') when querying.'
    );
  }
  return bcrypt.compare(candidate, this.passwordHash);
};

// ─── Model ───────────────────────────────────────────────────────────────────

const User = mongoose.model('User', userSchema);

module.exports = User;
