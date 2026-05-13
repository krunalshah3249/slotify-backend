const {
  isValidTimeString,
  timeToMinutes,
  isCalendarDateInPastUtc,
} = require('../utils/timeUtils');
const { trim, validCalendarDate, pass, fail } = require('./helpers');

function validateCreateAvailability(body) {
  const date = trim(body?.date);
  const startTime = trim(body?.startTime);
  const endTime = trim(body?.endTime);

  if (!date) {
    return fail('Date required');
  }
  if (!validCalendarDate(date)) {
    return fail('Invalid date');
  }
  if (!startTime) {
    return fail('Start time required');
  }
  if (!endTime) {
    return fail('End time required');
  }
  if (!isValidTimeString(startTime) || !isValidTimeString(endTime)) {
    return fail('Invalid time format (use HH:mm)');
  }
  if (timeToMinutes(endTime) <= timeToMinutes(startTime)) {
    return fail('End time must be greater than start time');
  }
  if (isCalendarDateInPastUtc(date)) {
    return fail('Date cannot be in the past');
  }

  return pass({ date, startTime, endTime });
}

module.exports = { validateCreateAvailability };
