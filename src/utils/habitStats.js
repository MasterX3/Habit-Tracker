import { addDays, getCurrentWeekDays, toLocalDateString } from './dateUtils';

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