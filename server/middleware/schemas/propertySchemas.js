/**
 * middleware/schemas/propertySchemas.js — Zod schemas for property endpoints.
 *
 * createPropertySchema  — used on POST /api/properties
 * updatePropertySchema  — used on PUT  /api/properties/:id
 *
 * The update schema makes every field optional, but enforces that
 * at least one recognised field is present (.refine) so the client
 * can't send an empty body and get a 200.
 *
 * propertyType is validated against the same enum as the Mongoose model
 * to catch invalid values before they ever touch the DB.
 */

'use strict';

const { z } = require('zod');

const PROPERTY_TYPES = ['Apartment', 'House', 'Studio'];

// ─── Shared sub-schemas ───────────────────────────────────────────────────────

const locationSchema = z.object({
  city   : z.string().trim().optional(),
  country: z.string().trim().optional(),
}).optional();

const propertyTypeSchema = z
  .enum(PROPERTY_TYPES, {
    errorMap: () => ({
      message: `propertyType must be one of: ${PROPERTY_TYPES.join(', ')}.`,
    }),
  })
  .optional()
  .nullable();

// ─── Create ───────────────────────────────────────────────────────────────────

const createPropertySchema = z.object({
  title: z
    .string({ required_error: 'title is required.' })
    .trim()
    .min(1,   { message: 'title cannot be empty.' })
    .max(120, { message: 'title must be 120 characters or fewer.' }),

  description: z
    .string()
    .trim()
    .optional()
    .default(''),

  price: z
    .number({ required_error: 'price is required.', invalid_type_error: 'price must be a number.' })
    .nonnegative({ message: 'price cannot be negative.' }),

  location: locationSchema,

  propertyType: propertyTypeSchema,

  imageUrls: z
    .array(z.string().url({ message: 'Each imageUrl must be a valid URL.' }))
    .optional()
    .default([]),
});

// ─── Update ───────────────────────────────────────────────────────────────────

const updatePropertySchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1,   { message: 'title cannot be empty.' })
      .max(120, { message: 'title must be 120 characters or fewer.' })
      .optional(),

    description: z.string().trim().optional(),

    price: z
      .number({ invalid_type_error: 'price must be a number.' })
      .nonnegative({ message: 'price cannot be negative.' })
      .optional(),

    location: locationSchema,

    propertyType: propertyTypeSchema,

    imageUrls: z
      .array(z.string().url({ message: 'Each imageUrl must be a valid URL.' }))
      .optional(),
  })
  .refine(
    (data) => Object.keys(data).length > 0,
    { message: 'Provide at least one field to update.' }
  );

// ─── Exports ─────────────────────────────────────────────────────────────────

module.exports = { createPropertySchema, updatePropertySchema };
