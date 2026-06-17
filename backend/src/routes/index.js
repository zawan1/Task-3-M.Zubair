const express = require('express');
const authRoutes = require('./authRoutes');
const complaintRoutes = require('./complaintRoutes');

const router = express.Router();

router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Municipal Complaint API is healthy.'
  });
});

router.use('/auth', authRoutes);
router.use('/complaints', complaintRoutes);

module.exports = router;
