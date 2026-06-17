const { pool } = require('./pool');
const fs = require('fs');
const path = require('path');
const { promisify } = require('util');

const readFileAsync = promisify(fs.readFile);

async function initDb() {
  const schemaPath = path.resolve(__dirname, '../../db/schema.sql');
  const schemaSql = await readFileAsync(schemaPath, 'utf8');

  // Execute sequentially as part of one migration script.
  await pool.query(schemaSql);
}



module.exports = {
  initDb
};


