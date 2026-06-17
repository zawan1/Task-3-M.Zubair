const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { jwtSecret, pgConfig } = require('../config');
const { pool } = require('../db/pool');
const { createId, normalizeEmail, pickUser } = require('../utils');
const userRepo = require('../repositories/userRepository');

function signToken(user) {
  return jwt.sign({ role: user.role, email: user.email }, jwtSecret, {
    subject: user.id,
    expiresIn: process.env.JWT_EXPIRES_IN || '2h'
  });
}

async function registerUser(payload) {
  const email = normalizeEmail(payload.email);

  const existing = await userRepo.findByEmailOrPhone({ email, phone: payload.phone });
  if (existing) {
    const error = new Error('Email already registered.');
    error.statusCode = 409;
    throw error;
  }

  const passwordHash = await bcrypt.hash(payload.password, 10);

  const created = await userRepo.createUser({
    fullName: payload.name.trim(),
    mobileNumber: payload.phone.trim(),
    email,
    passwordHash,
    role: payload.role || 'citizen',
    address: payload.address
  });

  // Keep response shape compatible with existing routes.
  return {
    user: pickUser(created),
    token: signToken(created)
  };
}

async function loginUser(payload) {
  const email = normalizeEmail(payload.email);
  const user = await userRepo.findByEmailOrPhone({ email, phone: null });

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

