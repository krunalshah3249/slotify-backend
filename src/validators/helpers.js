const { isValidCalendarDateString } = require('../utils/timeUtils');

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function trim(v) {
  return typeof v === 'string' ? v.trim() : '';
}

function validEmail(s) {
  return EMAIL.test(s);
}

function validCalendarDate(s) {
  return isValidCalendarDateString(s);
}

function pass(data) {
  return { valid: true, data };
}

function fail(message) {
  return { valid: false, message };
}

module.exports = { trim, validEmail, validCalendarDate, pass, fail };
