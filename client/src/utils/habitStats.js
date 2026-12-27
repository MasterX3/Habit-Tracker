import { addDays, getCurrentWeekDays, getWeekStart, toLocalDateString } from './dateUtils';

/**
 * Calculează streak-ul curent (zile consecutive) pornind din array-ul completedDates.
 */
export function calculateCurrentStreak(completedDates = [], referenceDate = new Date()) {
  if (!completedDates || completedDates.length === 0) return 0;

  const completedSet = new Set(completedDates);
  const todayStr = toLocalDateString(referenceDate);
  const yesterdayStr = addDays(todayStr, -1);

  // Dacă nici azi, nici ieri nu sunt bifate, streak-ul s-a întrerupt
  let cursor = null;
  if (completedSet.has(todayStr)) {
    cursor = todayStr;
  } else if (completedSet.has(yesterdayStr)) {
    cursor = yesterdayStr;
  } else {
    return 0;
  }

  let streak = 0;
  while (completedSet.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }

  return streak;
}

/** Câte din cele 7 zile ale săptămânii care începe la weekStart sunt bifate. */
function countCompletedInWeek(completedSet, weekStart) {
  let count = 0;
  for (let i = 0; i < 7; i += 1) {
    if (completedSet.has(addDays(weekStart, i))) count += 1;
  }
  return count;
}

/**
 * Streak săptămânal (pentru obiceiurile "Flexible"): numărul de săptămâni
 * consecutive (Luni–Duminică) în care bifările au atins targetPerWeek.
 * Săptămâna curentă e încă în desfășurare, așa că o numărăm doar dacă ținta
 * e deja atinsă; altfel pornim de la săptămâna trecută (streak-ul nu e rupt încă).
 */
export function calculateWeeklyStreak(completedDates = [], targetPerWeek = 1, referenceDate = new Date()) {
  const completedSet = new Set(completedDates);
  const target = Math.max(1, Number(targetPerWeek) || 1);

  let week = getWeekStart(toLocalDateString(referenceDate));
  if (countCompletedInWeek(completedSet, week) < target) {
    week = addDays(week, -7);
  }

  let streak = 0;
  while (countCompletedInWeek(completedSet, week) >= target) {
    streak += 1;
    week = addDays(week, -7);
  }
  return streak;
}

/**
 * Streak-ul unui obicei, în funcție de frecvență:
 *   Daily    -> zile consecutive
 *   Flexible -> săptămâni consecutive cu ținta atinsă
 * Întoarce { value, unit } ca UI-ul să poată afișa "4 days" sau "2 weeks".
 */
export function calculateHabitStreak(habit, referenceDate = new Date()) {
  if (habit.frequency === 'Flexible') {
    return {
      value: calculateWeeklyStreak(habit.completedDates, habit.targetPerWeek, referenceDate),
      unit: 'week',
    };
  }
  return { value: calculateCurrentStreak(habit.completedDates, referenceDate), unit: 'day' };
}

/** "1 day", "4 days", "2 weeks". */
export function formatStreak({ value, unit }) {
  return `${value} ${unit}${value === 1 ? '' : 's'}`;
}

/**
 * Calculează progresul pe săptămâna curentă (Luni-Duminică) raportat la targetPerWeek.
 */
export function calculateWeeklyProgress(habit, referenceDate = new Date()) {
  const weekDays = getCurrentWeekDays(referenceDate);
  const weekDateSet = new Set(weekDays.map((d) => d.date));

  const completedThisWeek = (habit.completedDates || []).filter((dateStr) =>
    weekDateSet.has(dateStr)
  ).length;

  const target = Math.max(1, Number(habit.targetPerWeek) || 1);
  const percentage = Math.min(100, Math.round((completedThisWeek / target) * 100));

  return {
    completedCount: completedThisWeek,
    target,
    percentage,
    isGoalMet: completedThisWeek >= target,
  };
}
