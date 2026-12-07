// Date helpers.
//
// All dates in the app are plain strings in the format "YYYY-MM-DD" (e.g. "2026-11-29").
// Why strings and not Date objects?
//   - they can be saved to localStorage and compared directly ("2026-11-01" < "2026-11-29")
//   - there is no time or time zone inside them, so a check-in can never "move" to
//     another day.
// Important: we build the string from the LOCAL date (getFullYear/getMonth/getDate).
// `date.toISOString()` would use UTC and could return yesterday's date late at night.

const MS_PER_DAY = 24 * 60 * 60 * 1000

/** Date object -> "YYYY-MM-DD" using local time. */
export function toISODate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/** "YYYY-MM-DD" -> Date object at local midnight. */
export function parseISODate(isoDate) {
  const [year, month, day] = isoDate.split('-').map(Number)
  return new Date(year, month - 1, day)
}

/** Today's date as "YYYY-MM-DD". */
export function todayISO() {
  return toISODate(new Date())
}

/** Adds (or subtracts, with a negative number) whole days. Handles month/year changes. */
export function addDays(isoDate, amount) {
  const date = parseISODate(isoDate)
  date.setDate(date.getDate() + amount)
  return toISODate(date)
}

/**
 * Monday of the week that contains the given date (weeks run Monday–Sunday).
 * getDay() returns 0 for Sunday … 6 for Saturday, so (day + 6) % 7 gives
 * how many days we are past Monday: Monday -> 0, Sunday -> 6.
 */
export function startOfWeek(isoDate) {
  const daysSinceMonday = (parseISODate(isoDate).getDay() + 6) % 7
  return addDays(isoDate, -daysSinceMonday)
}

/** The 7 dates of a week, starting from its Monday. */
export function getWeekDays(weekStart) {
  return Array.from({ length: 7 }, (_, index) => addDays(weekStart, index))
}

/**
 * Whole days from `fromDate` to `toDate` (positive when toDate is later).
 * Math.round removes the extra/missing hour on daylight-saving days.
 */
export function daysBetween(fromDate, toDate) {
  return Math.round((parseISODate(toDate) - parseISODate(fromDate)) / MS_PER_DAY)
}

/** Formats a date for display, e.g. "Sunday 29 November". */
export function formatDate(isoDate, options = { weekday: 'long', day: 'numeric', month: 'long' }) {
  return parseISODate(isoDate).toLocaleDateString('en-GB', options)
}

/** Formats a week for display, e.g. "24 Nov – 30 Nov 2026". */
export function formatWeekRange(weekStart) {
  const weekEnd = addDays(weekStart, 6)
  const start = formatDate(weekStart, { day: 'numeric', month: 'short' })
  const end = formatDate(weekEnd, { day: 'numeric', month: 'short', year: 'numeric' })
  return `${start} – ${end}`
}
