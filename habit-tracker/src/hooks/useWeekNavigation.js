import { useState } from 'react'
import { addDays, getWeekDays, startOfWeek } from '../utils/dates.js'

/**
 * Keeps track of which week is shown.
 * Only the offset is stored (0 = this week, -1 = last week, …); the dates are derived.
 * Future weeks are not allowed because future days cannot be ticked.
 */
export function useWeekNavigation(today) {
  const [offset, setOffset] = useState(0)

  const weekStart = addDays(startOfWeek(today), offset * 7)

  return {
    weekStart,
    days: getWeekDays(weekStart),
    isCurrentWeek: offset === 0,
    goToPrevious: () => setOffset((current) => current - 1),
    goToNext: () => setOffset((current) => Math.min(current + 1, 0)),
    goToCurrent: () => setOffset(0),
  }
}
