/**
 * app.js — Express application factory.
 *
 * Applies global middleware (security, logging, JSON parsing, CORS)
 * and registers all route groups. Exported so server.js can start
 * it after the DB connection is confirmed.
 */

'use strict';

const express  = require('express');
const cors     = require('cors');
const helmet   = require('helmet');
const morgan   = require('morgan');

// Route imports (add more here as you build features)
const indexRouter   = require('./routes/index');
const errorHandler  = require('./middleware/errorHandler');

const app = express();

// ─── Global Middleware ────────────────────────────────────────────────────────
app.use(helmet());                   // Set secure HTTP headers
app.use(cors());                     // Enable Cross-Origin Resource Sharing
app.use(morgan('dev'));              // HTTP request logger
app.use(express.json());             // Parse incoming JSON bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies

// ─── Routes ──────────────────────────────────────────────────────────────────
app.use('/api', indexRouter);

// ─── 404 Handler ─────────────────────────────────────────────────────────────
// Catches any request that didn't match a registered route.
app.use((_req, _res, next) => {
  const { NotFoundError } = require('./middleware/AppError');
  next(new NotFoundError('Route not found.'));
});

// ─── Central Error Handler ────────────────────────────────────────────────────
// Must be last — maps all thrown AppError subclasses + Mongoose/JWT errors
// to consistent HTTP responses. Controllers just call next(err).
app.use(errorHandler);

module.exports = app;
