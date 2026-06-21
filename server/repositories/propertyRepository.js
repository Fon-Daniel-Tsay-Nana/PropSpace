/**
 * repositories/propertyRepository.js — Data-access layer for the Property model.
 *
 * Rules for this file:
 *  ✅  Raw Mongoose queries only.
 *  ❌  No ownership checks — that is the service layer's responsibility.
 *  ❌  No req / res / next — framework-agnostic.
 */

'use strict';

const Property = require('../models/Property');

// ─── Read ─────────────────────────────────────────────────────────────────────

/**
 * Return a paginated list of properties with optional filters.
 *
 * @param {{
 *   city?     : string,
 *   minPrice? : number,
 *   maxPrice? : number,
 *   type?     : string,
 *   page?     : number,
 *   limit?    : number,
 * }} options
 * @returns {Promise<{ properties: Property[], total: number, page: number, pages: number }>}
 */
const findAll = async ({
  city,
  minPrice,
  maxPrice,
  type,
  page  = 1,
  limit = 12,
} = {}) => {
  const filter = {};

  if (city)     filter['location.city'] = { $regex: new RegExp(city, 'i') };
  if (type)     filter.propertyType    = type;
  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined) filter.price.$gte = Number(minPrice);
    if (maxPrice !== undefined) filter.price.$lte = Number(maxPrice);
  }

  const skip  = (Number(page) - 1) * Number(limit);

  const [properties, total] = await Promise.all([
    Property.find(filter)
      .sort({ price: 1, createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .populate('owner', 'username avatarUrl'),  // join minimal owner info
    Property.countDocuments(filter),
  ]);

  return {
    properties,
    total,
    page : Number(page),
    pages: Math.ceil(total / Number(limit)),
  };
};

/**
 * Find a single property by its Mongoose _id.
 *
 * @param {string} id
 * @returns {Promise<Property|null>}
 */
const findById = (id) =>
  Property.findById(id).populate('owner', 'username avatarUrl');

/**
 * Find all properties belonging to a specific owner.
 *
 * @param {string} ownerId
 * @returns {Promise<Property[]>}
 */
const findByOwner = (ownerId) =>
  Property.find({ owner: ownerId }).sort({ createdAt: -1 });

// ─── Write ────────────────────────────────────────────────────────────────────

/**
 * Create a new property document.
 * Caller must include the authenticated userId as `owner`.
 *
 * @param {object} data
 * @returns {Promise<Property>}
 */
const createProperty = (data) => Property.create(data);

/**
 * Update allowed fields on a property by id.
 * Returns the updated document or null if not found.
 * runValidators ensures schema rules are re-applied on update.
 *
 * @param {string} id
 * @param {object} fields
 * @returns {Promise<Property|null>}
 */
const updateById = (id, fields) =>
  Property.findByIdAndUpdate(
    id,
    { $set: fields },
    { new: true, runValidators: true }
  );

/**
 * Delete a property by id.
 * Returns the deleted document or null if not found.
 *
 * @param {string} id
 * @returns {Promise<Property|null>}
 */
const deleteById = (id) => Property.findByIdAndDelete(id);

// ─── Exports ─────────────────────────────────────────────────────────────────

module.exports = {
  findAll,
  findById,
  findByOwner,
  createProperty,
  updateById,
  deleteById,
};
