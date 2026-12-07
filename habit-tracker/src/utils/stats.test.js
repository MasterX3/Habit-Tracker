import { describe, expect, it } from 'vitest'
import {
  getCompletionRate,
  getCurrentStreak,
  getDailyStreak,
  getTodaySummary,
  getWeekProgress,
  getWeekSummary,
  getWeeklyStreak,
  toPercent,
} from './stats.js'

// Sunday 29 November 2026; its week starts on Monday 23 November.
const TODAY = '2026-11-29'
const WEEK = '2026-11-23'

const daily = { id: 'd', frequency: 'daily', target: 7, createdAt: '2026-11-20' }
const weekly = { id: 'w', frequency: 'weekly', target: 2, createdAt: '2026-11-09' }

const checkIn = (habitId, date) => ({ habitId, date })

describe('toPercent', () => {
  it('rounds, caps at 100 and handles 0 total', () => {
    expect(toPercent(1, 3)).toBe(33)
    expect(toPercent(9, 7)).toBe(100)
    expect(toPercent(0, 0)).toBe(0)
  })
})

describe('getDailyStreak', () => {
  it('is 0 without check-ins', () => {
    expect(getDailyStreak(new Set(), TODAY)).toBe(0)
  })

  it('counts today and the days before it', () => {
    const dates = new Set(['2026-11-27', '2026-11-28', '2026-11-29'])
    expect(getDailyStreak(dates, TODAY)).toBe(3)
  })

  it('keeps the streak when today is not ticked yet', () => {
    const dates = new Set(['2026-11-27', '2026-11-28'])
    expect(getDailyStreak(dates, TODAY)).toBe(2)
  })

  it('stops at the first missed day', () => {
    const dates = new Set(['2026-11-25', '2026-11-27', '2026-11-28', '2026-11-29'])
    expect(getDailyStreak(dates, TODAY)).toBe(3)
  })

  it('is 0 when yesterday and today were missed', () => {
    expect(getDailyStreak(new Set(['2026-11-27']), TODAY)).toBe(0)
  })
})

describe('getWeeklyStreak', () => {
  it('counts the current week once the target is reached', () => {
    // this week: 2, last week: 2, two weeks ago: 1 (target 2)
    const dates = new Set(['2026-11-24', '2026-11-26', '2026-11-16', '2026-11-18', '2026-11-10'])
    expect(getWeeklyStreak(dates, 2, TODAY)).toBe(2)
  })

  it('does not break the streak while the current week is in progress', () => {
    // this week: 1 (not reached yet), last week: 2
    const dates = new Set(['2026-11-24', '2026-11-16', '2026-11-18'])
    expect(getWeeklyStreak(dates, 2, TODAY)).toBe(1)
  })
})

describe('getCurrentStreak', () => {
  it('chooses the rule from the habit frequency', () => {
    const checkIns = [checkIn('d', '2026-11-28'), checkIn('d', '2026-11-29'), checkIn('w', '2026-11-24')]
    expect(getCurrentStreak(daily, checkIns, TODAY)).toBe(2)
    expect(getCurrentStreak(weekly, checkIns, TODAY)).toBe(0)
  })
})

describe('weekly progress', () => {
  const checkIns = [
    checkIn('d', '2026-11-23'),
    checkIn('d', '2026-11-24'),
    checkIn('w', '2026-11-23'),
    checkIn('w', '2026-11-24'),
    checkIn('w', '2026-11-25'),
    checkIn('d', '2026-11-16'), // previous week, must be ignored
  ]

  it('counts only the selected week', () => {
    expect(getWeekProgress(daily, checkIns, WEEK)).toEqual({ done: 2, target: 7, percent: 29 })
  })

  it('caps a habit at its target in the summary', () => {
    // daily 2/7 + weekly min(3, 2)/2 = 4/9
    expect(getWeekSummary([daily, weekly], checkIns, WEEK)).toEqual({ done: 4, target: 9, percent: 44 })
  })
})

describe('getTodaySummary', () => {
  it('only includes daily habits', () => {
    const checkIns = [checkIn('d', TODAY), checkIn('w', TODAY)]
    expect(getTodaySummary([daily, weekly], checkIns, TODAY)).toEqual({ done: 1, total: 1, percent: 100 })
  })
})

describe('getCompletionRate', () => {
  it('uses days since creation for daily habits', () => {
    // created 20 Nov -> 10 days until 29 Nov; 5 done -> 50%
    const checkIns = ['21', '22', '23', '24', '25'].map((d) => checkIn('d', `2026-11-${d}`))
    expect(getCompletionRate(daily, checkIns, TODAY)).toBe(50)
  })

  it('uses weeks × target for weekly habits', () => {
    // weeks of 9, 16 and 23 Nov = 3 weeks × 2 = 6 expected; 3 done -> 50%
    const checkIns = [checkIn('w', '2026-11-10'), checkIn('w', '2026-11-17'), checkIn('w', '2026-11-24')]
    expect(getCompletionRate(weekly, checkIns, TODAY)).toBe(50)
  })
})
