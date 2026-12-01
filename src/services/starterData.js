import { addDays, toLocalDateString } from '../utils/dateUtils';

/**
 * Transformă obiceiurile de start din JSON în obiecte gata de folosit.
 *
 * JSON-ul nu conține date fixe, ci `relativeOffsets` (ex. -2 = acum două zile),
 * pe care le transformăm în date reale 'YYYY-MM-DD' față de ziua de azi.
 * Astfel datele demo arată mereu actuale, indiferent când e deschisă aplicația.
 */
export function buildStarterHabits(rawHabits, todayStr = toLocalDateString()) {
  return rawHabits.map(({ relativeOffsets = [], ...habit }) => ({
    ...habit,
    createdAt: addDays(todayStr, -14),
    completedDates: relativeOffsets.map((offset) => addDays(todayStr, offset)).sort(),
  }));
}

/**
 * Încarcă JSON-ul de start asincron, cu import() dinamic.
 * Vite pune fișierul într-un chunk separat, descărcat doar când e nevoie
 * (prima vizită sau "Reset Demo"). Fiind asincron, UI-ul poate arăta o stare
 * reală de loading și o eroare dacă fișierul nu se poate încărca.
 */
export async function loadStarterHabits() {
  const module = await import('../data/starterHabits.json');
  return buildStarterHabits(module.default);
}
