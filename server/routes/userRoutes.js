/**
 * routes/userRoutes.js — User profile route definitions.
 *
 * Rules for this file:
 *  ✅  URL matching and HTTP-method binding only.
 *  ❌  No inline logic — every handler lives in userController.
 *
 * All routes are protected by the `protect` middleware.
 * Mounted at /api/users (see routes/index.js), so full paths are:
 *
 *   GET  /api/users/me            → return current user profile
 *   PUT  /api/users/me            → update username / phone / avatarUrl
 *   PUT  /api/users/me/password   → change password (requires oldPassword)
 */

'use strict';

const { Router }       = require('express');
const userController   = require('../controllers/userController');
const { protect }      = require('../middleware/authMiddleware');
const validate         = require('../middleware/validate');
const { updateProfileSchema, changePasswordSchema } = require('../middleware/schemas/userSchemas');

const router = Router();

// All routes in this file require a valid JWT
router.use(protect);

// GET  /api/users/me
router.get('/me', userController.getMe);

// PUT  /api/users/me
router.put('/me', validate(updateProfileSchema), userController.updateMe);

// PUT  /api/users/me/password
router.put('/me/password', validate(changePasswordSchema), userController.changePassword);

module.exports = router;
