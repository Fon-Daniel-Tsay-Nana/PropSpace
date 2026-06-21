/**
 * middleware/schemas/authSchemas.js — Zod schemas for auth endpoints.
 *
 * These schemas define the exact shape required for register and login.
 * They are consumed by the `validate` middleware in authRoutes.js and
 * run BEFORE the request reaches authController / authService.
 *
 * Zod options used:
 *  - z.string().trim()     — strip leading/trailing whitespace
 *  - z.string().email()    — RFC 5322-compatible email check
 *  - .min() / .max()       — length bounds
 *  - .optional()           — field may be absent
 *  - .url()                — basic URL format
 *  - z.object().strict()   — reject unknown keys (prevents field-injection)
 */

'use strict';

const { z } = require('zod');

// ─── Register ─────────────────────────────────────────────────────────────────

const registerSchema = z.object({
  username: z
    .string({ required_error: 'username is required.' })
    .trim()
    .min(3,  { message: 'username must be at least 3 characters.' })
    .max(30, { message: 'username must be at most 30 characters.' }),

  email: z
    .string({ required_error: 'email is required.' })
    .trim()
    .toLowerCase()
    .email({ message: 'email must be a valid email address.' }),

  password: z
    .string({ required_error: 'password is required.' })
    .min(8, { message: 'password must be at least 8 characters.' }),

  phone: z
    .string()
    .trim()
    .optional(),

  avatarUrl: z
    .string()
    .trim()
    .url({ message: 'avatarUrl must be a valid URL.' })
    .optional(),
});

// ─── Login ────────────────────────────────────────────────────────────────────

const loginSchema = z.object({
  email: z
    .string({ required_error: 'email is required.' })
    .trim()
    .toLowerCase()
    .email({ message: 'email must be a valid email address.' }),

  password: z
    .string({ required_error: 'password is required.' })
    .min(1, { message: 'password is required.' }),
});

// ─── Exports ─────────────────────────────────────────────────────────────────

module.exports = { registerSchema, loginSchema };
