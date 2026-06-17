const { Pool } = require('pg');
const { pgConfig } = require('../config');

const pool = new Pool({
  ...pgConfig,
  max: 10,
  idleTimeoutMillis: 30_000,
});

module.exports = {
  pool
};

