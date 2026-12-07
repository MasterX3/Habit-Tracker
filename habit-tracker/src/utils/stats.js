// Derived statistics.
//
// Nothing in this file is saved. Streaks and percentages are always calculated from the
// stored check-ins, so they can never disagree with the data.
// Every function is "pure": same input -> same output, no side effects. That makes them
// easy to unit-test (see stats.test.js).

import { addDays, daysBetween, getWeekDays, startOfWeek } from './dates.js'

/** Percentage 0–100, rounded, capped at 100. Returns 0 when total is 0. */
export function toPercent(done, total) {
  if (total <= 0) return 0
  return Math.round((Math.min(done, total) / total) * 100)
}

/** All dates on which a habit was done, as a Set for fast `has()` lookups. */
export function getHabitDates(checkIns, habitId) {
  return new Set(checkIns.filter((checkIn) => checkIn.habitId === habitId).map((c) => c.date))
}

/** True if the habit has a check-in on that date. */
export function isDoneOn(checkIns, habitId, date) {
  return checkIns.some((checkIn) => checkIn.habitId === habitId && checkIn.date === date)
}

/** How many days of the week starting at `weekStart` are in the set of done dates. */
export function countDoneInWeek(doneDates, weekStart) {
  return getWeekDays(weekStart).filter((day) => doneDates.has(day)).length
}

/**
 * Daily streak: consecutive done days counting back from today.
 * If today is not ticked yet we start from yesterday — the day is not over, so the
 * streak is not broken yet.
 */
export function getDailyStreak(doneDates, today) {
  let day = doneDates.has(today) ? today : addDays(today, -1)
  let streak = 0
  while (doneDates.has(day)) {
    streak += 1
    day = addDays(day, -1)
  }
  return streak
}

/**
 * Weekly streak: consecutive weeks (Mon–Sun) in which the target was reached.
 * The current week counts only once its target is reached; otherwise we start from
 * last week (the current week is still in progress).
 */
export function getWeeklyStreak(doneDates, target, today) {
  let week = startOfWeek(today)
  if (countDoneInWeek(doneDates, week) < target) week = addDays(week, -7)
  let streak = 0
  while (countDoneInWeek(doneDates, week) >= target) {
    streak += 1
    week = addDays(week, -7)
  }
  return streak
}

/** Current streak of a habit, in days (daily habits) or weeks (weekly habits). */
export function getCurrentStreak(habit, checkIns, today) {
  const doneDates = getHabitDates(checkIns, habit.id)
  return habit.frequency === 'daily'
    ? getDailyStreak(doneDates, today)
    : getWeeklyStreak(doneDates, habit.target, today)
}

/** Progress of one habit in one week: { done, target, percent }. */
export function getWeekProgress(habit, checkIns, weekStart) {
  const done = countDoneInWeek(getHabitDates(checkIns, habit.id), weekStart)
  return { done, target: habit.target, percent: toPercent(done, habit.target) }
}

/**
 * Progress of several habits in one week. Each habit can add at most its target,
 * so doing one habit 7 times cannot hide that another habit was skipped.
 */
export function getWeekSummary(habits, checkIns, weekStart) {
  let done = 0
  let target = 0
  habits.forEach((habit) => {
    const progress = getWeekProgress(habit, checkIns, weekStart)
    done += Math.min(progress.done, progress.target)
    target += progress.target
  })
  return { done, target, percent: toPercent(done, target) }
}

/** Daily habits done today: { done, total, percent }. Weekly habits are not "due" today. */
export function getTodaySummary(habits, checkIns, today) {
  const dailyHabits = habits.filter((habit) => habit.frequency === 'daily')
  const done = dailyHabits.filter((habit) => isDoneOn(checkIns, habit.id, today)).length
  return { done, total: dailyHabits.length, percent: toPercent(done, dailyHabits.length) }
}

/**
 * All-time completion rate since the habit was created.
 * Daily: done days / days since creation. Weekly: done / (weeks since creation × target).
 */
export function getCompletionRate(habit, checkIns, today) {
  const done = getHabitDates(checkIns, habit.id).size
  if (habit.frequency === 'daily') {
    return toPercent(done, daysBetween(habit.createdAt, today) + 1)
  }
  const weeks = Math.floor(daysBetween(startOfWeek(habit.createdAt), today) / 7) + 1
  return toPercent(done, weeks * habit.target)
}

/** Highest current streak among the given habits (0 when there are none). */
export function getBestStreak(habits, checkIns, today) {
  return habits.reduce((best, habit) => Math.max(best, getCurrentStreak(habit, checkIns, today)), 0)
}
