const express = require('express');
const { authMiddleware } = require('../middlewares/authMiddleware');
const {
  createAvailability,
  generateBookingLink,
} = require('../controllers/availabilityController');

const router = express.Router();

router.post('/', authMiddleware, createAvailability);
router.post('/generate-link', authMiddleware, generateBookingLink);

module.exports = router;
