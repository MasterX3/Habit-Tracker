import { describe, expect, it } from 'vitest'
import { addDays, daysBetween, getWeekDays, startOfWeek, toISODate } from './dates.js'

describe('toISODate', () => {
  it('uses the local date, not UTC', () => {
    // 23:30 local time must still be the same day.
    expect(toISODate(new Date(2026, 10, 29, 23, 30))).toBe('2026-11-29')
  })

  it('pads month and day with zeros', () => {
    expect(toISODate(new Date(2026, 0, 5))).toBe('2026-01-05')
  })
})

describe('addDays', () => {
  it('moves across month and year boundaries', () => {
    expect(addDays('2026-11-30', 1)).toBe('2026-12-01')
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28')
  })
})

describe('startOfWeek', () => {
  it('returns the same day for a Monday', () => {
    expect(startOfWeek('2026-11-23')).toBe('2026-11-23')
  })

  it('returns the previous Monday for a Sunday', () => {
    expect(startOfWeek('2026-11-29')).toBe('2026-11-23')
  })

  it('works across a year boundary', () => {
    expect(startOfWeek('2027-01-01')).toBe('2026-12-28')
  })
})

describe('getWeekDays', () => {
  it('returns 7 consecutive dates from Monday to Sunday', () => {
    const days = getWeekDays('2026-11-23')
    expect(days).toHaveLength(7)
    expect(days[0]).toBe('2026-11-23')
    expect(days[6]).toBe('2026-11-29')
  })
})

describe('daysBetween', () => {
  it('counts whole days, also across daylight-saving changes', () => {
    expect(daysBetween('2026-11-01', '2026-11-29')).toBe(28)
    expect(daysBetween('2026-03-01', '2026-04-01')).toBe(31)
    expect(daysBetween('2026-11-29', '2026-11-28')).toBe(-1)
  })
})
