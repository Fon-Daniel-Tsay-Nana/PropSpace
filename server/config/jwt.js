/**
 * config/jwt.js — JWT configuration.
 *
 * Exports the secret and expiry duration loaded from environment
 * variables. Import here whenever you need to sign or verify tokens,
 * rather than reading process.env inline across controllers.
 */

'use strict';

module.exports = {
  secret    : process.env.JWT_SECRET,
  expiresIn : process.env.JWT_EXPIRES_IN || '7d',
};
