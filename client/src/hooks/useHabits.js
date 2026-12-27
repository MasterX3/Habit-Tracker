import { useContext } from 'react';
import { HabitContext } from '../context/habitContext';

/**
 * Hook helper pentru a consuma HabitContext curat în componente.
 * Aruncă o eroare clară dacă e folosit în afara <HabitProvider>.
 */
export function useHabits() {
  const context = useContext(HabitContext);
  if (!context) {
    throw new Error('useHabits must be used within a HabitProvider');
  }
  return context;
}
