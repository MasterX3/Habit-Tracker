// All localStorage access lives here, outside the React components.
// localStorage can fail: it can be disabled (private mode, browser settings), full, or
// contain text that is not valid JSON. These functions never throw — they return an
// error message instead, and the UI decides how to show it.

export const DATA_KEY = 'habit-tracker:data'
export const BACKUP_KEY = 'habit-tracker:data-backup'
export const THEME_KEY = 'habit-tracker:theme'

/** Reads and parses a JSON value. Returns { value, error }. */
export function readJSON(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)
    if (raw === null) return { value: fallback, error: null }
    return { value: JSON.parse(raw), error: null }
  } catch {
    return { value: fallback, error: 'Saved data could not be read.' }
  }
}

/** Saves a value as JSON. Returns null on success or an error message. */
export function writeJSON(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
    return null
  } catch {
    return 'Your changes could not be saved in this browser (storage is full or disabled).'
  }
}

const EMPTY_DATA = { habits: [], checkIns: [] }

function isValidData(data) {
  return Boolean(data) && Array.isArray(data.habits) && Array.isArray(data.checkIns)
}

/**
 * Loads { habits, checkIns }. If the saved value is broken, the original text is copied
 * to a backup key (so nothing is lost) and the app starts with empty data.
 */
export function loadHabitData() {
  const { value, error } = readJSON(DATA_KEY, EMPTY_DATA)
  if (!error && isValidData(value)) return { data: value, error: null }

  try {
    const raw = window.localStorage.getItem(DATA_KEY)
    if (raw !== null) window.localStorage.setItem(BACKUP_KEY, raw)
  } catch {
    // Storage is not available at all; the error below already explains it.
  }
  return {
    data: EMPTY_DATA,
    error: `Saved habits could not be read, so the app started empty. The old data was kept under "${BACKUP_KEY}".`,
  }
}

/** Saves { habits, checkIns }. Returns null or an error message. */
export function saveHabitData(data) {
  return writeJSON(DATA_KEY, data)
}
