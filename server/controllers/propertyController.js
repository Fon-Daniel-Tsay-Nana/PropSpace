/**
 * controllers/propertyController.js — HTTP handlers for property endpoints.
 *
 * Rules for this file:
 *  ✅  Parse req.params / req.query / req.body.
 *  ✅  Call propertyService and send a shaped JSON response.
 *  ✅  Pass errors to next(err) — the central errorHandler picks the status code.
 *  ❌  No business logic, no ownership checks, no DB queries.
 *  ❌  No manual status-code selection for errors — always use next(err).
 *
 * Response envelope:
 *   success: true  → { success: true, data: { property | properties | meta } }
 *   success: false → handled by errorHandler middleware
 */

'use strict';

const propertyService = require('../services/propertyService');

// ─── GET /api/properties ──────────────────────────────────────────────────────

/**
 * Public — paginated property list with optional filters.
 * Query params: city, minPrice, maxPrice, type, page, limit
 */
const listProperties = async (req, res, next) => {
  try {
    const { city, minPrice, maxPrice, type, page, limit } = req.query;
    const result = await propertyService.listProperties({
      city, minPrice, maxPrice, type, page, limit,
    });
    return res.status(200).json({ success: true, data: result });
  } catch (err) {
    return next(err);
  }
};

// ─── GET /api/properties/mine ─────────────────────────────────────────────────

/**
 * Protected — returns only the authenticated user's listings.
 */
const getMyProperties = async (req, res, next) => {
  try {
    const properties = await propertyService.getMyProperties(req.user.userId);
    return res.status(200).json({ success: true, data: { properties } });
  } catch (err) {
    return next(err);
  }
};

// ─── GET /api/properties/:id ──────────────────────────────────────────────────

/**
 * Public — single property by id. 404 if not found (service throws NotFoundError).
 */
const getProperty = async (req, res, next) => {
  try {
    const property = await propertyService.getProperty(req.params.id);
    return res.status(200).json({ success: true, data: { property } });
  } catch (err) {
    return next(err);
  }
};

// ─── POST /api/properties ─────────────────────────────────────────────────────

/**
 * Protected — create a new listing.
 * Required body: { title, price }
 * Optional body: { description, location, propertyType, imageUrls }
 *
 * 201 on success; service throws ValidationError → errorHandler returns 400.
 */
const createProperty = async (req, res, next) => {
  try {
    const property = await propertyService.createProperty(
      req.user.userId,
      req.body
    );
    return res.status(201).json({ success: true, data: { property } });
  } catch (err) {
    return next(err);
  }
};

// ─── PUT /api/properties/:id ──────────────────────────────────────────────────

/**
 * Protected + ownership — update an existing listing.
 * Service throws NotFoundError (→ 404) or ForbiddenError (→ 403) as needed.
 */
const updateProperty = async (req, res, next) => {
  try {
    const property = await propertyService.updateProperty(
      req.params.id,
      req.user.userId,
      req.body
    );
    return res.status(200).json({ success: true, data: { property } });
  } catch (err) {
    return next(err);
  }
};

// ─── DELETE /api/properties/:id ───────────────────────────────────────────────

/**
 * Protected + ownership — delete a listing.
 * Service throws NotFoundError (→ 404) or ForbiddenError (→ 403) as needed.
 * Returns 200 with a confirmation message (no body data needed).
 */
const deleteProperty = async (req, res, next) => {
  try {
    await propertyService.deleteProperty(req.params.id, req.user.userId);
    return res.status(200).json({
      success: true,
      data: { message: 'Property deleted successfully.' },
    });
  } catch (err) {
    return next(err);
  }
};

// ─── Exports ─────────────────────────────────────────────────────────────────

module.exports = {
  listProperties,
  getMyProperties,
  getProperty,
  createProperty,
  updateProperty,
  deleteProperty,
};
