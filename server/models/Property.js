/**
 * models/Property.js — Mongoose schema and model for PropSpace property listings.
 *
 * Schema design notes:
 *  - `location` is an embedded sub-document (not a ref) because city/country
 *    are immutable descriptors queried together and never shared across documents.
 *  - `imageUrls` is a plain array of strings; upload/CDN logic lives in the
 *    service layer, not here.
 *  - `owner` is a reference to User so we can populate full owner details
 *    in listing responses without duplicating data.
 *  - A compound index on { 'location.city', price } is added explicitly to
 *    support the primary filter pattern (filter by city, sort/range by price)
 *    without a full collection scan.
 *  - `propertyType` uses an enum to enforce known values at the DB level,
 *    acting as a second guard after controller/service validation.
 */

'use strict';

const mongoose = require('mongoose');

// ─── Sub-document: Location ───────────────────────────────────────────────────

const locationSchema = new mongoose.Schema(
  {
    city: {
      type : String,
      trim : true,
    },
    country: {
      type : String,
      trim : true,
    },
  },
  { _id: false } // no separate _id for the embedded sub-document
);

// ─── Main Schema ─────────────────────────────────────────────────────────────

const propertySchema = new mongoose.Schema(
  {
    title: {
      type     : String,
      required : [true, 'Property title is required'],
      trim     : true,
      maxlength: [120, 'Title must be 120 characters or fewer'],
    },

    description: {
      type   : String,
      trim   : true,
      default: '',
    },

    price: {
      type    : Number,
      required: [true, 'Price is required'],
      min     : [0, 'Price cannot be negative'],
    },

    location: {
      type   : locationSchema,
      default: () => ({}),
    },

    propertyType: {
      type    : String,
      enum    : {
        values : ['Apartment', 'House', 'Studio'],
        message: 'propertyType must be one of: Apartment, House, Studio',
      },
      default : null,
    },

    /**
     * Array of absolute URLs (or relative paths) pointing to property images.
     * The service layer is responsible for uploading images and providing
     * valid URLs before calling Property.create() / property.save().
     */
    imageUrls: {
      type   : [String],
      default: [],
    },

    /**
     * Reference to the User who listed this property.
     * Indexed individually so lookups of "all properties by owner X"
     * remain fast even before the compound index can help.
     */
    owner: {
      type    : mongoose.Schema.Types.ObjectId,
      ref     : 'User',
      required: [true, 'Property must have an owner'],
      index   : true,
    },
  },
  {
    // Automatically manages createdAt and updatedAt timestamps
    timestamps: true,

    versionKey: false,

    toJSON  : { virtuals: true, transform: _cleanOutput },
    toObject: { virtuals: true, transform: _cleanOutput },
  }
);

// ─── Serialisation transform ──────────────────────────────────────────────────
// Removes the internal _id field from serialised output; the virtual `id`
// (string) is still present via virtuals: true.
function _cleanOutput(_doc, ret) {
  delete ret._id;
  return ret;
}

// ─── Indexes ─────────────────────────────────────────────────────────────────

/**
 * Compound index: city + price
 *
 * Optimises the most common query pattern:
 *   "Find all properties in <city> with price between X and Y, sorted by price"
 *
 * MongoDB can satisfy this query using only the index (a "covered query")
 * without touching the collection documents themselves.
 *
 * Index field order matters:
 *  1. Equality field first (city)  — narrows the working set immediately
 *  2. Range/sort field second (price) — allows in-index range scan + sort
 */
propertySchema.index({ 'location.city': 1, price: 1 });

/**
 * Index on propertyType to support fast enum-filtered queries
 * (e.g. "show me all Studios").
 */
propertySchema.index({ propertyType: 1 });

// ─── Model ───────────────────────────────────────────────────────────────────

const Property = mongoose.model('Property', propertySchema);

module.exports = Property;
