const express = require('express');
const {
  getBookingBySlug,
  getAvailableSlots,
  bookSlot,
} = require('../controllers/bookController');

const router = express.Router();

router.get('/:slug/slots', getAvailableSlots);
router.post('/:slug', bookSlot);
router.get('/:slug', getBookingBySlug);

module.exports = router;
