const DAY_MS = 24 * 60 * 60 * 1000;

const isIsoDay = (value) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !isNaN(new Date(value));

// Nights between two YYYY-MM-DD days.
const nightsBetween = (start, end) => Math.round((new Date(end) - new Date(start)) / DAY_MS);

const addDays = (isoDay, n) => new Date(new Date(isoDay).getTime() + n * DAY_MS).toISOString().slice(0, 10);

// One day of slack, because the visitor's time zone may be behind the server's.
const isPast = (value) => new Date(value).getTime() < Date.now() - 2 * DAY_MS;

module.exports = { isIsoDay, nightsBetween, addDays, isPast };
