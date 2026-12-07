// Loads the bundled starter content (src/data/sampleHabits.json).
//
// The JSON is loaded with a dynamic import(), so Vite puts it in a separate file that is
// only downloaded when the user asks for sample habits. Because that is asynchronous,
// the UI shows a loading state and can show an error if the file cannot be loaded.
//
// The JSON stores "days ago" numbers instead of real dates, so the demo data is always
// recent. Here we transform it into the same shape the app saves.

import { addDays } from '../utils/dates.js'
import { createId } from '../utils/habits.js'

export async function loadSampleData(today) {
  const module = await import('../data/sampleHabits.json')
  const sampleHabits = module.default.habits

  const habits = sampleHabits.map((sample) => ({
    id: createId(),
    title: sample.title,
    category: sample.category,
    frequency: sample.frequency,
    target: sample.target,
    status: 'active',
    createdAt: addDays(today, -sample.createdDaysAgo),
  }))

  const checkIns = sampleHabits.flatMap((sample, index) =>
    sample.doneDaysAgo.map((daysAgo) => ({ habitId: habits[index].id, date: addDays(today, -daysAgo) })),
  )

  return { habits, checkIns }
}
