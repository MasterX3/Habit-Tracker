import { useReducer, useEffect, useState, useMemo, useCallback, useRef } from 'react';
import {
  fetchHabits,
  createHabit,
  updateHabit,
  deleteHabit,
  setCheckIn,
  removeCheckIn,
} from '../api/habitsApi';
import { HabitContext } from './habitContext';
import { habitReducer } from './habitReducer';

/**
 * Ține lista de obiceiuri sincronizată cu API-ul Express + PostgreSQL.
 * Păstrează aceeași interfață (habits, dispatch, isLoading, loadError etc.)
 * ca restul componentelor să funcționeze fără modificări majore.
 */
export function HabitProvider({ children }) {
  const [habits, rawDispatch] = useReducer(habitReducer, []);
  const habitsRef = useRef(habits);
  habitsRef.current = habits;

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [storageError, setStorageError] = useState(null);

  const reloadHabits = useCallback(async () => {
    const res = await fetchHabits({ limit: 100 });
    rawDispatch({ type: 'RESET_DATA', payload: res.data ?? [] });
  }, []);

  // Încărcare inițială din backend
  useEffect(() => {
    let cancelled = false;

    async function loadInitial() {
      setIsLoading(true);
      setLoadError(null);
      try {
        const res = await fetchHabits({ limit: 100 });
        if (!cancelled) {
          rawDispatch({ type: 'RESET_DATA', payload: res.data ?? [] });
        }
      } catch (err) {
        if (!cancelled) {
          setLoadError(
            err.message || 'Could not load habits from the server. Make sure the backend is running.'
          );
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    loadInitial();
    return () => {
      cancelled = true;
    };
  }, []);

  // Dispatch conectat la API-ul real
  const dispatch = useCallback(
    async (action) => {
      setStorageError(null);

      try {
        switch (action.type) {
          case 'ADD_HABIT': {
            const created = await createHabit({
              title: action.payload.title,
              category: action.payload.category,
              frequency: action.payload.frequency,
              targetPerWeek: action.payload.targetPerWeek,
              status: action.payload.status || 'active',
            });
            rawDispatch({ type: 'ADD_HABIT', payload: created });
            return created;
          }

          case 'UPDATE_HABIT': {
            const { id, ...updates } = action.payload;
            rawDispatch(action);
            const updated = await updateHabit(id, updates);
            rawDispatch({ type: 'UPDATE_HABIT', payload: updated });
            return updated;
          }

          case 'TOGGLE_CHECKIN': {
            const { habitId, dateStr } = action.payload;
            const current = habitsRef.current.find((h) => h.id === habitId);
            const isCompleted = current?.completedDates?.includes(dateStr);

            rawDispatch(action);
            if (isCompleted) {
              await removeCheckIn(habitId, dateStr);
            } else {
              await setCheckIn(habitId, dateStr, true);
            }
            return null;
          }

          case 'TOGGLE_PAUSE': {
            const { id } = action.payload;
            const current = habitsRef.current.find((h) => h.id === id);
            const nextStatus = current?.status === 'paused' ? 'active' : 'paused';

            rawDispatch(action);
            await updateHabit(id, { status: nextStatus });
            return null;
          }

          case 'ARCHIVE_HABIT': {
            const id = action.payload?.id;
            rawDispatch(action);
            await updateHabit(id, { status: 'archived' });
            return null;
          }

          case 'RESTORE_HABIT': {
            const id = action.payload?.id;
            rawDispatch(action);
            await updateHabit(id, { status: 'active' });
            return null;
          }

          case 'DELETE_HABIT': {
            const id = action.payload?.id;
            rawDispatch(action);
            await deleteHabit(id);
            return null;
          }

          case 'RESET_DATA': {
            rawDispatch(action);
            return null;
          }

          default: {
            rawDispatch(action);
            return null;
          }
        }
      } catch (err) {
        setStorageError(err.message || 'Could not save changes to the server.');
        // Re-sincronizăm cu baza de date dacă o operație a eșuat
        await reloadHabits().catch(() => {});
        throw err;
      }
    },
    [reloadHabits]
  );

  // "Reset Demo" reîncarcă acum lista reală de pe server
  const resetToStarterData = useCallback(async () => {
    setLoadError(null);
    await reloadHabits();
  }, [reloadHabits]);

  const clearLoadError = useCallback(() => setLoadError(null), []);
  const clearError = useCallback(() => setStorageError(null), []);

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
    [
      habits,
      dispatch,
      isLoading,
      loadError,
      clearLoadError,
      resetToStarterData,
      storageError,
      clearError,
    ]
  );

  return <HabitContext.Provider value={value}>{children}</HabitContext.Provider>;
}
