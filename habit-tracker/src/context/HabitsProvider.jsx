import { useEffect, useMemo, useReducer, useState } from 'react'
import { loadHabitData, saveHabitData } from '../services/storage.js'
import { buildHabit, normaliseHabitValues } from '../utils/habits.js'
import { HabitsContext } from './HabitsContext.js'
import { habitsReducer } from './habitsReducer.js'

// Holds the habit data for the whole app.
// 1. On start, read the saved data once (lazy initial state).
// 2. useReducer keeps { habits, checkIns } and applies actions.
// 3. Whenever the state changes, save it to localStorage.
export function HabitsProvider({ children }) {
  const [initial] = useState(loadHabitData)
  const [state, dispatch] = useReducer(habitsReducer, initial.data)
  const [storageError, setStorageError] = useState(initial.error)

  // Saving to localStorage synchronises React with an external system, so an effect is
  // the right place. State is only set when saving fails.
  useEffect(() => {
    const error = saveHabitData(state)
    // oxlint-disable-next-line react/set-state-in-effect
    if (error) setStorageError(error)
  }, [state])

  // Small functions so components do not need to know the action names.
  // dispatch never changes, so this object is created only once.
  const actions = useMemo(
    () => ({
      addHabit: (values, today) => dispatch({ type: 'ADD_HABIT', habit: buildHabit(values, today) }),
      updateHabit: (id, values) => dispatch({ type: 'UPDATE_HABIT', id, changes: normaliseHabitValues(values) }),
      setStatus: (id, status) => dispatch({ type: 'SET_STATUS', id, status }),
      deleteHabit: (id) => dispatch({ type: 'DELETE_HABIT', id }),
      toggleCheckIn: (habitId, date) => dispatch({ type: 'TOGGLE_CHECK_IN', habitId, date }),
      loadSample: (data) => dispatch({ type: 'LOAD_SAMPLE', data }),
      dismissStorageError: () => setStorageError(null),
    }),
    [],
  )

  const value = useMemo(() => ({ ...state, storageError, ...actions }), [state, storageError, actions])

  // React 19: a context object can be used directly as its provider.
  return <HabitsContext value={value}>{children}</HabitsContext>
}
