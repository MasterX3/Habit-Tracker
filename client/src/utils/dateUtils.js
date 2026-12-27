/**
 * Formatează un obiect Date în string local 'YYYY-MM-DD'
 * (evită decalajul de fus orar dat de toISOString()).
 */
export function toLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Parsează un string 'YYYY-MM-DD' într-un obiect Date la miezul nopții local.
 */
export function parseLocalDate(dateStr) {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/**
 * Adaugă sau scade un număr de zile dintr-un string 'YYYY-MM-DD'.
 */
export function addDays(dateStr, days) {
  const date = parseLocalDate(dateStr);
  date.setDate(date.getDate() + days);
  return toLocalDateString(date);
}

/**
 * Întoarce lunea săptămânii din care face parte data dată ('YYYY-MM-DD').
 * getDay(): 0 = Duminică ... 6 = Sâmbătă, deci (getDay() + 6) % 7 = câte zile
 * au trecut de luni (Luni -> 0, Duminică -> 6).
 */
export function getWeekStart(dateStr) {
  const daysSinceMonday = (parseLocalDate(dateStr).getDay() + 6) % 7;
  return addDays(dateStr, -daysSinceMonday);
}

/**
 * Returnează cele 7 zile ale săptămânii curente (Luni -> Duminică),
 * fiecare cu data ISO, etichetă scurtă și flag dacă este ziua de azi.
 */
export function getCurrentWeekDays(referenceDate = new Date()) {
  const todayStr = toLocalDateString(referenceDate);
  const current = parseLocalDate(todayStr);

  // getDay(): 0 = Duminică, 1 = Luni ... 6 = Sâmbătă -> convertim ca Luni să fie 0
  const dayOfWeek = current.getDay();
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;

  const monday = new Date(current);
  monday.setDate(current.getDate() + diffToMonday);

  const shortLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const fullLabels = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday',
  ];

  return Array.from({ length: 7 }, (_, index) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + index);
    const iso = toLocalDateString(d);

    return {
      date: iso,
      shortLabel: shortLabels[index],
      fullLabel: fullLabels[index],
      dayNumber: d.getDate(),
      isToday: iso === todayStr,
      isFuture: iso > todayStr,
    };
  });
}