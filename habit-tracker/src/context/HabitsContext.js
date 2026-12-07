import { createContext } from 'react'

// The context object only. The provider is in HabitsProvider.jsx and components read
// it with the useHabits() hook.
export const HabitsContext = createContext(null)
