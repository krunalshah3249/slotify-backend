const {
  isValidTimeString,
  timeToMinutes,
  isCalendarDateInPastUtc,
} = require('../utils/timeUtils');
const { trim, validEmail, validCalendarDate, pass, fail } = require('./helpers');

function validateBookRequest(body) {
  const date = trim(body?.date);
  const startTime = trim(body?.startTime);
  const endTime = trim(body?.endTime);
  const visitorName = trim(body?.visitorName);
  const visitorEmail = trim(body?.visitorEmail);

  if (!date || !validCalendarDate(date)) {
    return fail('Valid date required');
  }
  if (!startTime) {
    return fail('Start time required');
  }
  if (!endTime) {
    return fail('End time required');
  }
  if (!visitorName) {
    return fail('Visitor name required');
  }
  if (!visitorEmail) {
    return fail('Visitor email required');
  }
  if (!validEmail(visitorEmail)) {
    return fail('Visitor email must be valid');
  }
  if (!isValidTimeString(startTime) || !isValidTimeString(endTime)) {
    return fail('Invalid time format');
  }
  if (timeToMinutes(endTime) <= timeToMinutes(startTime)) {
    return fail('Invalid time range');
  }
  if (isCalendarDateInPastUtc(date)) {
    return fail('Invalid date');
  }

  return pass({ date, startTime, endTime, visitorName, visitorEmail });
}

module.exports = { validateBookRequest };
