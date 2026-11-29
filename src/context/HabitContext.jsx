import { createContext, useContext, useReducer, useEffect, useState } from 'react';
import starterHabitsRaw from '../data/starterHabits.json';
import { addDays, toLocalDateString } from '../utils/dateUtils';
import { useLocalStorage } from '../hooks/useLocalStorage';

const STORAGE_KEY = 'habit_tracker_v1';

const HabitContext = createContext(null);

/**
 * Construiește datele inițiale din JSON-ul starter, calculând datele reale
 * față de ziua curentă.
 */
export function buildStarterHabits() {
  const todayStr = toLocalDateString(new Date());
  return starterHabitsRaw.map(({ relativeOffsets = [], ...habit }) => ({
    ...habit,
    createdAt: addDays(todayStr, -7),
    completedDates: relativeOffsets.map((offset) => addDays(todayStr, offset)),
  }));
}

/**
 * Reducer pur cu actualizări strict imutabile.
 */
function habitReducer(state, action) {
  switch (action.type) {
    case 'ADD_HABIT': {
      const newHabit = {
        id: `habit-${Date.now()}`,
        title: action.payload.title.trim(),
        category: action.payload.category,
        frequency: action.payload.frequency,
        targetPerWeek: Number(action.payload.targetPerWeek),
        status: 'active',
        createdAt: toLocalDateString(new Date()),
        completedDates: [],
      };
      return [newHabit, ...state];
    }

    case 'UPDATE_HABIT': {
      return state.map((habit) =>
        habit.id === action.payload.id
          ? {
              ...habit,
              title: action.payload.title.trim(),
              category: action.payload.category,
              frequency: action.payload.frequency,
              targetPerWeek: Number(action.payload.targetPerWeek),
            }
          : habit
      );
    }

    case 'TOGGLE_CHECKIN': {
      const { habitId, dateStr } = action.payload;
      return state.map((habit) => {
        if (habit.id !== habitId) return habit;

        const alreadyCompleted = habit.completedDates.includes(dateStr);
        const updatedDates = alreadyCompleted
          ? habit.completedDates.filter((d) => d !== dateStr)
          : [...habit.completedDates, dateStr].sort();

        return {
          ...habit,
          completedDates: updatedDates,
        };
      });
    }

    case 'TOGGLE_PAUSE': {
      return state.map((habit) =>
        habit.id === action.payload.id
          ? {
              ...habit,
              status: habit.status === 'paused' ? 'active' : 'paused',
            }
          : habit
      );
    }

    case 'ARCHIVE_HABIT': {
      return state.map((habit) =>
        habit.id === action.payload.id ? { ...habit, status: 'archived' } : habit
      );
    }

    case 'RESTORE_HABIT': {
      return state.map((habit) =>
        habit.id === action.payload.id ? { ...habit, status: 'active' } : habit
      );
    }

    case 'DELETE_HABIT': {
      return state.filter((habit) => habit.id !== action.payload.id);
    }

    case 'RESET_DATA': {
      return buildStarterHabits();
    }

    default:
      return state;
  }
}

export function HabitProvider({ children }) {
  const [persistedHabits, setPersistedHabits, { storageError, clearError }] = useLocalStorage(
    STORAGE_KEY,
    buildStarterHabits
  );

  const [habits, dispatch] = useReducer(habitReducer, persistedHabits);
  const [isLoading, setIsLoading] = useState(true);

  // Sincronizează modificările din reducer înapoi în localStorage
  useEffect(() => {
    setPersistedHabits(habits);
  }, [habits, setPersistedHabits]);

  // Simulează o scurtă stare de inițializare pentru a demonstra loading state
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 250);
    return () => clearTimeout(timer);
  }, []);

  const value = {
    habits,
    dispatch,
    isLoading,
    storageError,
    clearError,
  };

  return <HabitContext.Provider value={value}>{children}</HabitContext.Provider>;
}

/**
 * Hook helper pentru a consuma HabitContext curat în componente.
 */
export function useHabits() {
  const context = useContext(HabitContext);
  if (!context) {
    throw new Error('useHabits must be used within a HabitProvider');
  }
  return context;
}