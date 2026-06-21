/**
 * services/propertyService.js — Business logic for property listings.
 *
 * Rules for this file:
 *  ✅  All ownership checks happen HERE before any mutating repo call.
 *  ✅  Throws typed AppError subclasses — no status codes in controllers.
 *  ❌  No req / res / next.
 *  ❌  No raw Mongoose queries — always go through propertyRepository.
 *
 * Ownership contract:
 *   updateProperty and deleteProperty receive the requesting userId.
 *   They fetch the document first, compare owner, and throw ForbiddenError
 *   before touching the DB again. This is a single-query ownership check —
 *   controllers never see the raw document at all.
 */

'use strict';

const propertyRepo = require('../repositories/propertyRepository');
const {
  ValidationError,
  NotFoundError,
  ForbiddenError,
} = require('../middleware/AppError');

// ─── Helpers ──────────────────────────────────────────────────────────────────

const ALLOWED_TYPES = ['Apartment', 'House', 'Studio'];

/**
 * Validate the required fields for a new property.
 * Throws ValidationError so the error handler returns 400 automatically.
 */
const validatePropertyInput = ({ title, price, propertyType }) => {
  if (!title || typeof title !== 'string' || !title.trim()) {
    throw new ValidationError('title is required.');
  }
  if (price === undefined || price === null || isNaN(Number(price))) {
    throw new ValidationError('price must be a valid number.');
  }
  if (Number(price) < 0) {
    throw new ValidationError('price cannot be negative.');
  }
  if (propertyType && !ALLOWED_TYPES.includes(propertyType)) {
    throw new ValidationError(
      `propertyType must be one of: ${ALLOWED_TYPES.join(', ')}.`
    );
  }
};

/**
 * Fetch a property and assert the requester is its owner.
 * Returns the document on success; throws NotFoundError or ForbiddenError.
 *
 * @param {string} propertyId
 * @param {string} requestingUserId
 * @returns {Promise<Property>}
 */
const assertOwnership = async (propertyId, requestingUserId) => {
  const property = await propertyRepo.findById(propertyId);

  if (!property) {
    throw new NotFoundError('Property not found.');
  }

  // Compare as strings — owner is an ObjectId, requestingUserId is a string
  if (property.owner._id.toString() !== requestingUserId.toString()) {
    throw new ForbiddenError('You do not have permission to modify this property.');
  }

  return property;
};

// ─── Service operations ───────────────────────────────────────────────────────

/**
 * Return a paginated, filtered list of properties (public).
 */
const listProperties = ({ city, minPrice, maxPrice, type, page, limit }) =>
  propertyRepo.findAll({ city, minPrice, maxPrice, type, page, limit });

/**
 * Return a single property by id (public).
 * Throws NotFoundError if it doesn't exist.
 */
const getProperty = async (id) => {
  const property = await propertyRepo.findById(id);
  if (!property) throw new NotFoundError('Property not found.');
  return property;
};

/**
 * Return all listings owned by the requesting user (protected).
 */
const getMyProperties = (userId) => propertyRepo.findByOwner(userId);

/**
 * Create a new property listing (protected).
 * Validates required fields before hitting the DB.
 *
 * @param {string} ownerId
 * @param {object} dto
 */
const createProperty = async (ownerId, dto) => {
  validatePropertyInput(dto);

  const { title, description, price, location, propertyType, imageUrls } = dto;

  return propertyRepo.createProperty({
    title       : title.trim(),
    description : description || '',
    price       : Number(price),
    location    : location || {},
    propertyType: propertyType || null,
    imageUrls   : imageUrls   || [],
    owner       : ownerId,
  });
};

/**
 * Update an existing property (protected + ownership check).
 * Only the fields provided in `fields` are changed.
 * Throws NotFoundError (404) or ForbiddenError (403) if applicable.
 *
 * @param {string} propertyId
 * @param {string} requestingUserId
 * @param {object} fields
 */
const updateProperty = async (propertyId, requestingUserId, fields) => {
  // Ownership check — throws before any write if user doesn't own it
  await assertOwnership(propertyId, requestingUserId);

  // Strip fields that must not be changed via this route
  const { title, description, price, location, propertyType, imageUrls } = fields;
  const updates = {};

  if (title        !== undefined) updates.title        = title.trim();
  if (description  !== undefined) updates.description  = description;
  if (price        !== undefined) {
    if (isNaN(Number(price)) || Number(price) < 0) {
      throw new ValidationError('price must be a non-negative number.');
    }
    updates.price = Number(price);
  }
  if (location     !== undefined) updates.location     = location;
  if (propertyType !== undefined) {
    if (!ALLOWED_TYPES.includes(propertyType)) {
      throw new ValidationError(
        `propertyType must be one of: ${ALLOWED_TYPES.join(', ')}.`
      );
    }
    updates.propertyType = propertyType;
  }
  if (imageUrls    !== undefined) updates.imageUrls    = imageUrls;

  return propertyRepo.updateById(propertyId, updates);
};

/**
 * Delete a property (protected + ownership check).
 * Throws NotFoundError (404) or ForbiddenError (403) if applicable.
 *
 * @param {string} propertyId
 * @param {string} requestingUserId
 */
const deleteProperty = async (propertyId, requestingUserId) => {
  // Ownership check — throws before any delete if user doesn't own it
  await assertOwnership(propertyId, requestingUserId);
  await propertyRepo.deleteById(propertyId);
};

// ─── Exports ─────────────────────────────────────────────────────────────────

module.exports = {
  listProperties,
  getProperty,
  getMyProperties,
  createProperty,
  updateProperty,
  deleteProperty,
};
