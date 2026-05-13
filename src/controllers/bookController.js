const User = require('../models/User');
const Availability = require('../models/Availability');
const Booking = require('../models/Booking');
const { validateBookRequest } = require('../validators/bookValidator');
const {
  parseDateOnly,
  startOfTodayUtc,
  utcDateKey,
  dayBoundsUtc,
  isYmdFormat,
} = require('../utils/timeUtils');
const { slotsForDayWithAvailability, filterBookedSlots } = require('../services/slotService');

function userByBookingSlug(slug) {
  return User.findOne({ bookingSlug: slug });
}

async function getBookingBySlug(req, res, next) {
  try {
    const user = await userByBookingSlug(req.params.slug).select('name');
    if (!user) {
      return res.status(404).json({ success: false, message: 'Booking link not found' });
    }
    const today = startOfTodayUtc();
    const rows = await Availability.find({ userId: user._id, date: { $gte: today } }).select('date');
    const availableDates = [...new Set(rows.map((r) => utcDateKey(r.date)))].sort();
    return res.json({
      success: true,
      user: { name: user.name },
      availableDates,
    });
  } catch (e) {
    next(e);
  }
}

async function getAvailableSlots(req, res, next) {
  try {
    const { slug } = req.params;
    const dateStr = req.query.date;
    if (!isYmdFormat(dateStr)) {
      return res.status(400).json({ success: false, message: 'Valid date query required (YYYY-MM-DD)' });
    }
    const user = await userByBookingSlug(slug);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Booking link not found' });
    }

    const dayDate = parseDateOnly(dateStr);
    const { dayStart, nextDay } = dayBoundsUtc(dayDate);
    const availabilities = await Availability.find({
      userId: user._id,
      date: { $gte: dayStart, $lt: nextDay },
    });

    const slotsWithIds = slotsForDayWithAvailability(availabilities);
    const booked = await Booking.find({
      bookingSlug: slug,
      bookedDate: parseDateOnly(dateStr),
      status: 'booked',
    }).select('startTime endTime');

    const open = filterBookedSlots(slotsWithIds, booked);
    const slots = open.map(({ startTime, endTime }) => ({ startTime, endTime }));
    return res.json({ success: true, slots });
  } catch (e) {
    next(e);
  }
}

async function bookSlot(req, res, next) {
  try {
    const { slug } = req.params;
    const user = await userByBookingSlug(slug);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Booking link not found' });
    }

    const v = validateBookRequest(req.body);
    if (!v.valid) {
      return res.status(400).json({ success: false, message: v.message });
    }
    const { date, startTime, endTime, visitorName, visitorEmail } = v.data;

    const bookedDate = parseDateOnly(date);
    const { dayStart, nextDay } = dayBoundsUtc(bookedDate);
    const availabilities = await Availability.find({
      userId: user._id,
      date: { $gte: dayStart, $lt: nextDay },
    });

    const slotsWithIds = slotsForDayWithAvailability(availabilities);
    const match = slotsWithIds.find((s) => s.startTime === startTime && s.endTime === endTime);
    if (!match) {
      return res.status(400).json({ success: false, message: 'Slot should exist' });
    }

    const conflict = await Booking.findOne({
      bookingSlug: slug,
      bookedDate,
      startTime,
      endTime,
      status: 'booked',
    });
    if (conflict) {
      return res.status(400).json({ success: false, message: 'Slot already booked' });
    }

    await Booking.create({
      availabilityId: match.availabilityId,
      userId: user._id,
      bookingSlug: slug,
      bookedDate,
      startTime,
      endTime,
      visitorName,
      visitorEmail,
      status: 'booked',
    });

    return res.status(201).json({ success: true, message: 'Booking successful' });
  } catch (e) {
    next(e);
  }
}

module.exports = { getBookingBySlug, getAvailableSlots, bookSlot };
