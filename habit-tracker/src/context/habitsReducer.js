// Reducer for the shared habit data: { habits, checkIns }.
//
// A reducer is a pure function (state, action) -> new state. It never changes the old
// state: it always returns new arrays/objects with the spread operator, map and filter.
// That is what lets React notice the change and re-render.

export const initialHabitsState = { habits: [], checkIns: [] }

export function habitsReducer(state, action) {
  switch (action.type) {
    case 'ADD_HABIT':
      return { ...state, habits: [...state.habits, action.habit] }

    case 'UPDATE_HABIT':
      return {
        ...state,
        habits: state.habits.map((habit) =>
          habit.id === action.id ? { ...habit, ...action.changes } : habit,
        ),
      }

    case 'SET_STATUS':
      return {
        ...state,
        habits: state.habits.map((habit) =>
          habit.id === action.id ? { ...habit, status: action.status } : habit,
        ),
      }

    case 'DELETE_HABIT':
      // Also remove the habit's check-ins so no orphan data stays in storage.
      return {
        habits: state.habits.filter((habit) => habit.id !== action.id),
        checkIns: state.checkIns.filter((checkIn) => checkIn.habitId !== action.id),
      }

    case 'TOGGLE_CHECK_IN': {
      const { habitId, date } = action
      const exists = state.checkIns.some((c) => c.habitId === habitId && c.date === date)
      return {
        ...state,
        checkIns: exists
          ? state.checkIns.filter((c) => !(c.habitId === habitId && c.date === date))
          : [...state.checkIns, { habitId, date }],
      }
    }

    case 'LOAD_SAMPLE':
      return {
        habits: [...state.habits, ...action.data.habits],
        checkIns: [...state.checkIns, ...action.data.checkIns],
      }

    default:
      throw new Error(`Unknown action type: ${action.type}`)
  }
}
