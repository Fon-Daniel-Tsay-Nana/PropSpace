/**
 * routes/authRoutes.js — Authentication route definitions.
 *
 * Rules for this file:
 *  ✅  URL matching and HTTP-method binding only.
 *  ❌  No inline logic — every handler lives in authController.
 *
 * Mounted at /api/auth (see routes/index.js), so full paths are:
 *   POST /api/auth/register
 *   POST /api/auth/login
 *   GET  /api/auth/me        — protected; requires valid Bearer token
 */

'use strict';

const { Router }                        = require('express');
const authController                    = require('../controllers/authController');
const { protect }                       = require('../middleware/authMiddleware');
const validate                          = require('../middleware/validate');
const { registerSchema, loginSchema }   = require('../middleware/schemas/authSchemas');

const router = Router();

// POST /api/auth/register  — validated before controller
router.post('/register', validate(registerSchema), authController.register);

// POST /api/auth/login  — validated before controller
router.post('/login', validate(loginSchema), authController.login);

// GET /api/auth/me  — protected route (token required)
router.get('/me', protect, authController.me);

module.exports = router;
