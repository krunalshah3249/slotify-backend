const Availability = require('../models/Availability');
const { validateCreateAvailability } = require('../validators/availabilityValidator');
const { parseDateOnly, dayBoundsUtc, rangesOverlap } = require('../utils/timeUtils');

async function hasOverlap(userId, date, startTime, endTime) {
  const { dayStart, nextDay } = dayBoundsUtc(date);
  const rows = await Availability.find({
    userId,
    date: { $gte: dayStart, $lt: nextDay },
  });
  return rows.some((row) => rangesOverlap(startTime, endTime, row.startTime, row.endTime));
}

async function createAvailability(req, res, next) {
  try {
    const v = validateCreateAvailability(req.body);
    if (!v.valid) {
      return res.status(400).json({ success: false, message: v.message });
    }
    const { date, startTime, endTime } = v.data;
    const dateObj = parseDateOnly(date);
    if (await hasOverlap(req.user._id, dateObj, startTime, endTime)) {
      return res.status(400).json({ success: false, message: 'Overlapping availability should not exist' });
    }
    const row = await Availability.create({
      userId: req.user._id,
      date: dateObj,
      startTime,
      endTime,
    });
    return res.status(201).json({
      success: true,
      message: 'Availability created',
      data: {
        _id: row._id,
        date,
        startTime: row.startTime,
        endTime: row.endTime,
      },
    });
  } catch (e) {
    next(e);
  }
}

function generateBookingLink(req, res) {
  const base = process.env.BOOKING_BASE_URL || 'http://localhost:3000';
  const bookingLink = `${base.replace(/\/$/, '')}/book/${req.user.bookingSlug}`;
  return res.json({ success: true, bookingLink });
}

module.exports = { createAvailability, generateBookingLink };
