const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { jwtSecret, jwtExpiresIn } = require('../config');
const { getUsers, setUsers } = require('../store');
const { createId, normalizeEmail, pickUser } = require('../utils');

function signToken(user) {
  return jwt.sign({ role: user.role, email: user.email }, jwtSecret, {
    subject: user.id,
    expiresIn: jwtExpiresIn
  });
}

async function registerUser(payload) {
  const email = normalizeEmail(payload.email);
  const users = getUsers();

  if (users.some((user) => normalizeEmail(user.email) === email)) {
    const error = new Error('Email already registered.');
    error.statusCode = 409;
    throw error;
  }

  const passwordHash = await bcrypt.hash(payload.password, 10);
  const user = {
    id: createId('usr'),
    name: payload.name.trim(),
    email,
    phone: payload.phone.trim(),
    role: payload.role || 'citizen',
    passwordHash,
    createdAt: new Date().toISOString()
  };

  setUsers([...users, user]);

  return {
    user: pickUser(user),
    token: signToken(user)
  };
}

async function loginUser(payload) {
  const email = normalizeEmail(payload.email);
  const user = getUsers().find((entry) => normalizeEmail(entry.email) === email);

  if (!user) {
    const error = new Error('Invalid credentials.');
    error.statusCode = 401;
    throw error;
  }

  const passwordMatches = await bcrypt.compare(payload.password, user.passwordHash);
  if (!passwordMatches) {
    const error = new Error('Invalid credentials.');
    error.statusCode = 401;
    throw error;
  }

  return {
    user: pickUser(user),
    token: signToken(user)
  };
}

module.exports = {
  registerUser,
  loginUser,
  signToken
};
