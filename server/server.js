/**
 * server.js — Entry point for the PropSpace API server.
 *
 * Load order matters:
 *  1. dotenv  — must run first so every subsequent require sees env vars
 *  2. connectDB — refuses to continue if MongoDB is unreachable
 *  3. app.listen — only reached after a confirmed DB connection
 */

'use strict';

// 1️⃣  Populate process.env BEFORE any other module reads it
require('dotenv').config();

const app       = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;

(async () => {
  // 2️⃣  Connect to MongoDB — exits process on failure
  await connectDB();

  // 3️⃣  Start HTTP server only after DB is confirmed live
  app.listen(PORT, () => {
    console.log(`✅  PropSpace server running → http://localhost:${PORT}`);
    console.log(`    Environment: ${process.env.NODE_ENV || 'development'}`);
  });
})();
