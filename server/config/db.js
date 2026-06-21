/**
 * config/db.js — MongoDB connection helper.
 *
 * Reads MONGO_URI from the environment and establishes a Mongoose
 * connection. Logs success or exits the process on failure so the
 * server never starts in a broken state.
 *
 * Runtime event listeners also handle unexpected disconnects and
 * errors that occur after the initial connection is established.
 */

'use strict';

const mongoose = require('mongoose');

// ─── Runtime connection event listeners ──────────────────────────────────────
mongoose.connection.on('disconnected', () => {
  console.warn('⚠️   MongoDB disconnected.');
});

mongoose.connection.on('error', (err) => {
  console.error(`❌  MongoDB runtime error: ${err.message}`);
});

// ─── Connect ─────────────────────────────────────────────────────────────────
const connectDB = async () => {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    console.error(
      '❌  MONGO_URI is not defined.\n' +
      '    Copy .env.example → .env and set a valid connection string.'
    );
    process.exit(1);
  }

  try {
    const conn = await mongoose.connect(uri);

    console.log(`🍃  MongoDB connected → ${conn.connection.host}  (db: ${conn.connection.name})`);
  } catch (err) {
    console.error(`❌  MongoDB connection failed: ${err.message}`);
    process.exit(1); // Refuse to start the server with no database
  }
};

module.exports = connectDB;
