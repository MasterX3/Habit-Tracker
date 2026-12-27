import { createContext } from 'react';

// Doar obiectul de context. Provider-ul e în HabitProvider.jsx,
// iar componentele îl citesc prin hook-ul useHabits() (src/hooks/useHabits.js).
export const HabitContext = createContext(null);
