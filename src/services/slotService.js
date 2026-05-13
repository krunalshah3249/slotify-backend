const { SLOT_DURATION_MINUTES, timeToMinutes, minutesToTime } = require('../utils/timeUtils');

function generateSlotsForRange(startTime, endTime) {
  const slots = [];
  let cur = timeToMinutes(startTime);
  const end = timeToMinutes(endTime);
  while (cur + SLOT_DURATION_MINUTES <= end) {
    slots.push({
      startTime: minutesToTime(cur),
      endTime: minutesToTime(cur + SLOT_DURATION_MINUTES),
    });
    cur += SLOT_DURATION_MINUTES;
  }
  return slots;
}

/**
 * All bookable 30-minute slots for the day, with parent availability id.
 * Dedupes if the same time window appears twice.
 */
function slotsForDayWithAvailability(availabilities) {
  const list = [];
  for (const a of availabilities) {
    for (const s of generateSlotsForRange(a.startTime, a.endTime)) {
      list.push({
        startTime: s.startTime,
        endTime: s.endTime,
        availabilityId: a._id,
      });
    }
  }
  const byKey = new Map();
  for (const item of list) {
    const key = `${item.startTime}-${item.endTime}`;
    if (!byKey.has(key)) {
      byKey.set(key, item);
    }
  }
  return [...byKey.values()].sort(
    (x, y) => timeToMinutes(x.startTime) - timeToMinutes(y.startTime)
  );
}

function filterBookedSlots(slots, bookedList) {
  return slots.filter(
    (s) => !bookedList.some((b) => b.startTime === s.startTime && b.endTime === s.endTime)
  );
}

module.exports = { generateSlotsForRange, slotsForDayWithAvailability, filterBookedSlots };
