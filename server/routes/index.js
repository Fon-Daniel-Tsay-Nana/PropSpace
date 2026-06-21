/**
 * routes/index.js — Root API router.
 *
 * Mount all feature routers here. Each sub-router only handles
 * URL matching — no inline logic ever lives in this file.
 *
 * Current routes:
 *   /api/health                  → health check
 *   /api/auth/register           → POST  — create account
 *   /api/auth/login              → POST  — obtain JWT
 *   /api/auth/me                 → GET   — profile (protected)
 *   /api/users/me                → GET|PUT — profile (protected)
 *   /api/users/me/password       → PUT   — change password (protected)
 *   /api/properties              → GET   — list (public)
 *   /api/properties/mine         → GET   — own listings (protected)
 *   /api/properties/:id          → GET   — single (public)
 *   /api/properties              → POST  — create (protected)
 *   /api/properties/:id          → PUT   — update (protected + owner)
 *   /api/properties/:id          → DELETE — delete (protected + owner)
 */

'use strict';

const { Router }      = require('express');
const authRoutes      = require('./authRoutes');
const userRoutes      = require('./userRoutes');
const propertyRoutes  = require('./propertyRoutes');

const router = Router();

// ─── Health Check ─────────────────────────────────────────────────────────────
router.get('/health', (_req, res) => {
  res.json({ success: true, message: 'PropSpace API is up 🚀' });
});

// ─── Feature Routers ──────────────────────────────────────────────────────────
router.use('/auth',       authRoutes);      // Auth endpoints
router.use('/users',      userRoutes);      // User profile endpoints
router.use('/properties', propertyRoutes);  // Property listing endpoints

module.exports = router;

