/**
 * Calendar dates in the API are `YYYY-MM-DD` stored as UTC midnight.
 * date-fns: `isValid`, `isBefore`. Times are `HH:mm` strings.
 */
const { isBefore, isValid } = require('date-fns');

const SLOT_DURATION_MINUTES = 30;
const YMD = /^\d{4}-\d{2}-\d{2}$/;

function timeToMinutes(t) {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}

function minutesToTime(mins) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function isValidTimeString(s) {
  return /^\d{2}:\d{2}$/.test(s);
}

function rangesOverlap(startA, endA, startB, endB) {
  const a0 = timeToMinutes(startA);
  const a1 = timeToMinutes(endA);
  const b0 = timeToMinutes(startB);
  const b1 = timeToMinutes(endB);
  return a0 < b1 && b0 < a1;
}

/** Calendar day `YYYY-MM-DD` as UTC midnight (matches how we store `date` / `bookedDate`). */
function parseDateOnly(dateStr) {
  const [y, mo, d] = dateStr.split('-').map(Number);
  if ([y, mo, d].some((n) => Number.isNaN(n))) {
    return new Date(NaN);
  }
  return new Date(Date.UTC(y, mo - 1, d, 0, 0, 0, 0));
}

function utcDateKey(d) {
  const x = new Date(d);
  return `${x.getUTCFullYear()}-${String(x.getUTCMonth() + 1).padStart(2, '0')}-${String(x.getUTCDate()).padStart(2, '0')}`;
}

function startOfTodayUtc() {
  const n = new Date();
  return new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate(), 0, 0, 0, 0));
}

/** `[dayStart, nextDay)` in UTC for the calendar day of `d`. */
function dayBoundsUtc(d) {
  const x = new Date(d);
  const dayStart = new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth(), x.getUTCDate(), 0, 0, 0, 0));
  const nextDay = new Date(dayStart);
  nextDay.setUTCDate(nextDay.getUTCDate() + 1);
  return { dayStart, nextDay };
}

function isYmdFormat(s) {
  return typeof s === 'string' && YMD.test(s);
}

/** Parses and checks the string is a real calendar day (rejects rollover e.g. 2026-02-30). */
function isValidCalendarDateString(s) {
  if (!isYmdFormat(s)) {
    return false;
  }
  const d = parseDateOnly(s);
  if (!isValid(d)) {
    return false;
  }
  return utcDateKey(d) === s;
}

/** True if `YYYY-MM-DD` is strictly before today (UTC calendar). */
function isCalendarDateInPastUtc(ymd) {
  const day = parseDateOnly(ymd);
  if (!isValid(day)) {
    return true;
  }
  return isBefore(day, startOfTodayUtc());
}

module.exports = {
  SLOT_DURATION_MINUTES,
  timeToMinutes,
  minutesToTime,
  isValidTimeString,
  rangesOverlap,
  parseDateOnly,
  utcDateKey,
  startOfTodayUtc,
  dayBoundsUtc,
  isYmdFormat,
  isValidCalendarDateString,
  isCalendarDateInPastUtc,
};
