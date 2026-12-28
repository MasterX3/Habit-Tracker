import { toLocalDateString } from '../utils/dateUtils';

/**
 * Reducer pur cu actualizări strict imutabile.
 *
 * Primește starea curentă (array-ul de obiceiuri) și o acțiune { type, payload }
 * și întoarce un array NOU. Nu modifică niciodată obiectele vechi: folosim
 * map / filter / spread (...), ca React să observe schimbarea și să re-randeze.
 */
export function habitReducer(state, action) {
  switch (action.type) {
        case 'ADD_HABIT': {
      const newHabit = {
        id: action.payload.id ?? `habit-${Date.now()}`,
        title: action.payload.title.trim(),
        category: action.payload.category,
        frequency: action.payload.frequency,
        targetPerWeek: Number(action.payload.targetPerWeek),
        status: action.payload.status ?? 'active',
        createdAt: action.payload.createdAt ?? toLocalDateString(),
        completedDates: action.payload.completedDates ?? [],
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

    // Înlocuiește toate obiceiurile cu datele de start (payload = array-ul nou).
    case 'RESET_DATA': {
      return action.payload;
    }

    default:
      return state;
  }
}
