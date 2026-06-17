const { pool } = require('../db/pool');

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

function mapUserRow(row) {
  if (!row) return null;
  return {
    id: row.user_id,
    name: row.full_name,
    email: row.email,
    phone: row.mobile_number,
    role: row.role,
    passwordHash: row.password_hash,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

async function findById(id) {
  const { rows } = await pool.query(
    'SELECT user_id, full_name, mobile_number, email, password_hash, role, address, created_at, updated_at FROM users WHERE user_id = $1',
    [id]
  );
  return mapUserRow(rows[0]);
}

async function findByEmailOrPhone({ email, phone }) {
  const normEmail = normalizeEmail(email);
  const normPhone = String(phone || '').trim();

  const { rows } = await pool.query(
    `SELECT user_id, full_name, mobile_number, email, password_hash, role, address, created_at, updated_at
     FROM users
     WHERE (email IS NOT NULL AND LOWER(email) = LOWER($1))
        OR (mobile_number = $2)`,
    [normEmail, normPhone]
  );

  return mapUserRow(rows[0]);
}

async function isEmailTaken(email) {
  const normEmail = normalizeEmail(email);
  const { rows } = await pool.query('SELECT 1 FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1', [normEmail]);
  return rows.length > 0;
}

async function createUser({ fullName, mobileNumber, email, passwordHash, role, address }) {
  const { rows } = await pool.query(
    `INSERT INTO users (full_name, mobile_number, email, password_hash, role, address)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING user_id, full_name, mobile_number, email, password_hash, role, address, created_at, updated_at`,
    [fullName, mobileNumber, email || null, passwordHash, role || 'citizen', address || null]
  );

  return mapUserRow(rows[0]);
}

module.exports = {
  findById,
  findByEmailOrPhone,
  isEmailTaken,
  createUser
};

