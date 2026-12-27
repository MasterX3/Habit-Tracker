import { useReducer, useEffect, useState, useMemo, useCallback } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { loadStarterHabits } from '../services/starterData';
import { HabitContext } from './habitContext';
import { habitReducer } from './habitReducer';

const STORAGE_KEY = 'habit_tracker_v1';

/**
 * Ține lista de obiceiuri pentru toată aplicația.
 * 1. useLocalStorage citește datele salvate. `null` înseamnă că nu există încă
 *    nimic salvat (prima vizită sau date corupte).
 * 2. În acest caz încărcăm asincron obiceiurile de start (stare reală de loading).
 * 3. useReducer ține starea curentă și aplică acțiunile trimise cu dispatch.
 * 4. La fiecare schimbare, efectul copiază starea înapoi în localStorage.
 */
export function HabitProvider({ children }) {
  const [persistedHabits, setPersistedHabits, { storageError, clearError }] = useLocalStorage(
    STORAGE_KEY,
    null
  );

  // Calculat o singură dată, la pornire.
  const [needsStarterData] = useState(persistedHabits === null);
  const [habits, dispatch] = useReducer(habitReducer, persistedHabits ?? []);
  const [isLoading, setIsLoading] = useState(needsStarterData);
  const [loadError, setLoadError] = useState(null);

  // Prima vizită: încărcăm datele de start din JSON.
  useEffect(() => {
    if (!needsStarterData) return undefined;

    // `cancelled` evită actualizarea stării dacă efectul a fost anulat
    // (React StrictMode rulează efectele de două ori în development).
    let cancelled = false;

    loadStarterHabits()
      .then((starterHabits) => {
        if (!cancelled) dispatch({ type: 'RESET_DATA', payload: starterHabits });
      })
      .catch(() => {
        if (!cancelled) {
          setLoadError('Starter habits could not be loaded. You can still create your own habits.');
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [needsStarterData]);

  // Sincronizează modificările din reducer înapoi în localStorage
  // (nu în timpul încărcării, ca să nu salvăm o listă goală temporară).
  useEffect(() => {
    if (!isLoading) setPersistedHabits(habits);
  }, [habits, isLoading, setPersistedHabits]);

  // Folosit de butonul "Reset Demo". Întoarce un Promise, ca pagina să poată
  // afișa loading și eroare.
  const resetToStarterData = useCallback(async () => {
    const starterHabits = await loadStarterHabits();
    dispatch({ type: 'RESET_DATA', payload: starterHabits });
  }, []);

  const clearLoadError = useCallback(() => setLoadError(null), []);

  // useMemo: obiectul se recreează doar când se schimbă una din valori,
  // ca să nu re-randăm inutil toate componentele care folosesc contextul.
  const value = useMemo(
    () => ({
      habits,
      dispatch,
      isLoading,
      loadError,
      clearLoadError,
      resetToStarterData,
      storageError,
      clearError,
    }),
    [habits, isLoading, loadError, clearLoadError, resetToStarterData, storageError, clearError]
  );

  return <HabitContext.Provider value={value}>{children}</HabitContext.Provider>;
}
