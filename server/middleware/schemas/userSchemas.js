/**
 * middleware/schemas/userSchemas.js — Zod schemas for user profile endpoints.
 */

'use strict';

const { z } = require('zod');

// ─── Update Profile ──────────────────────────────────────────────────────────

const updateProfileSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, { message: 'username must be at least 3 characters.' })
    .max(30, { message: 'username must be at most 30 characters.' })
    .optional(),

  phone: z
    .string()
    .trim()
    .optional(),

  avatarUrl: z
    .string()
    .trim()
    .url({ message: 'avatarUrl must be a valid URL.' })
    .optional(),
}).refine(data => data.username !== undefined || data.phone !== undefined || data.avatarUrl !== undefined, {
  message: 'Provide at least one field to update: username, phone, or avatarUrl.',
});

// ─── Change Password ─────────────────────────────────────────────────────────

const changePasswordSchema = z.object({
  oldPassword: z
    .string({ required_error: 'oldPassword and newPassword are required.' })
    .min(1, { message: 'oldPassword and newPassword are required.' }),

  newPassword: z
    .string({ required_error: 'oldPassword and newPassword are required.' })
    .min(8, { message: 'newPassword must be at least 8 characters.' }),
});

module.exports = { updateProfileSchema, changePasswordSchema };
