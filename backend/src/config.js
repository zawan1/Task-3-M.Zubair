const path = require('path');

const backendRoot = path.resolve(__dirname, '..');

module.exports = {
  port: Number(process.env.PORT || 3000),
  jwtSecret: process.env.JWT_SECRET || 'dev-secret-change-me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '2h',

  // Legacy JSON paths (kept for backward compatibility; no longer the source of truth)
  dataDir: path.resolve(backendRoot, process.env.DATA_DIR || 'data'),
  usersFile: path.resolve(backendRoot, process.env.DATA_DIR || 'data', 'users.json'),
  complaintsFile: path.resolve(backendRoot, process.env.DATA_DIR || 'data', 'complaints.json'),

  // PostgreSQL configuration
  pgConfig: {
    host: process.env.PGHOST || '127.0.0.1',
    port: Number(process.env.PGPORT || 5432),
    database: process.env.PGDATABASE || 'decodelabs_municipal_complaints',
    user: process.env.PGUSER || 'postgres',
    password: process.env.PGPASSWORD || 'postgres'
  }
};

