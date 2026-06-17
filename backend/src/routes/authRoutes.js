const express = require('express');
const { authenticate } = require('../middleware/auth');
const { authLoginSchema, authRegisterSchema } = require('../validation');
const { loginUser, registerUser } = require('../services/authService');
const { pickUser } = require('../utils');

const router = express.Router();

router.post('/register', async (req, res, next) => {
  try {
    const payload = authRegisterSchema.parse(req.body);
    const result = await registerUser(payload);

    res.status(201).json({
      success: true,
      message: 'User registered successfully.',
      data: result
    });
  } catch (error) {
    next(error);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const payload = authLoginSchema.parse(req.body);
    const result = await loginUser(payload);

    res.status(200).json({
      success: true,
      message: 'Login successful.',
      data: result
    });
  } catch (error) {
    next(error);
  }
});

router.get('/me', authenticate, (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      user: pickUser(req.user)
    }
  });
});

module.exports = router;
