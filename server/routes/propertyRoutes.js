/**
 * routes/propertyRoutes.js — Property listing route definitions.
 *
 * Rules for this file:
 *  ✅  URL matching and HTTP-method binding only.
 *  ❌  No inline logic — every handler lives in propertyController.
 *
 * Mounted at /api/properties (see routes/index.js):
 *
 *   GET    /api/properties          public  — paginated list + filters
 *   GET    /api/properties/mine     protected — caller's own listings
 *   GET    /api/properties/:id      public  — single listing
 *   POST   /api/properties          protected — create listing
 *   PUT    /api/properties/:id      protected + ownership — update listing
 *   DELETE /api/properties/:id      protected + ownership — delete listing
 *
 * IMPORTANT: /mine must be declared BEFORE /:id so Express doesn't
 * treat the literal string "mine" as an :id parameter.
 */

'use strict';

const { Router }                                        = require('express');
const propertyController                                = require('../controllers/propertyController');
const { protect }                                       = require('../middleware/authMiddleware');
const validate                                          = require('../middleware/validate');
const { createPropertySchema, updatePropertySchema }    = require('../middleware/schemas/propertySchemas');

const router = Router();

// ─── Public routes ────────────────────────────────────────────────────────────
router.get('/',     propertyController.listProperties);
router.get('/mine', protect, propertyController.getMyProperties); // ← before /:id
router.get('/:id',  propertyController.getProperty);

// ─── Protected routes ─────────────────────────────────────────────────────────
router.post('/',      protect, validate(createPropertySchema), propertyController.createProperty);
router.put('/:id',    protect, validate(updatePropertySchema), propertyController.updateProperty);
router.delete('/:id', protect,                                 propertyController.deleteProperty);

module.exports = router;
