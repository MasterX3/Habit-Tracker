import { useContext } from 'react'
import { HabitsContext } from '../context/HabitsContext.js'

/** Reads the shared habit data and actions. Must be used inside <HabitsProvider>. */
export function useHabits() {
  const context = useContext(HabitsContext)
  if (!context) throw new Error('useHabits must be used inside <HabitsProvider>.')
  return context
}
