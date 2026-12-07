// Validation rules for the habit form (see docs/plan.md, "Data model").
// Returns an object with one message per invalid field. An empty object means valid.

import categories from '../data/categories.json'

export const TITLE_MIN_LENGTH = 2
export const TITLE_MAX_LENGTH = 50
export const WEEKLY_TARGET_MIN = 1
export const WEEKLY_TARGET_MAX = 6
export const DAILY_TARGET = 7

const categoryIds = categories.map((category) => category.id)

/**
 * @param values         { title, category, frequency, target } from the form
 * @param existingHabits all habits, used to prevent duplicate titles
 * @param editingId      id of the habit being edited (it may keep its own title)
 */
export function validateHabit(values, existingHabits = [], editingId = null) {
  const errors = {}
  const title = values.title.trim()

  if (!title) {
    errors.title = 'Title is required.'
  } else if (title.length < TITLE_MIN_LENGTH) {
    errors.title = `Title must be at least ${TITLE_MIN_LENGTH} characters.`
  } else if (title.length > TITLE_MAX_LENGTH) {
    errors.title = `Title must be at most ${TITLE_MAX_LENGTH} characters.`
  } else {
    const duplicate = existingHabits.some(
      (habit) =>
        habit.id !== editingId &&
        habit.status !== 'archived' &&
        habit.title.trim().toLowerCase() === title.toLowerCase(),
    )
    if (duplicate) errors.title = 'You already have a habit with this title.'
  }

  if (!categoryIds.includes(values.category)) {
    errors.category = 'Choose a category.'
  }

  if (values.frequency !== 'daily' && values.frequency !== 'weekly') {
    errors.frequency = 'Choose how often you want to do this habit.'
  }

  // The input gives us a string, so convert it first.
  const target = Number(values.target)
  if (values.frequency === 'daily' && target !== DAILY_TARGET) {
    errors.target = `Daily habits have a target of ${DAILY_TARGET} days per week.`
  }
  if (values.frequency === 'weekly') {
    const isWholeNumber = Number.isInteger(target)
    if (!isWholeNumber || target < WEEKLY_TARGET_MIN || target > WEEKLY_TARGET_MAX) {
      errors.target = `Enter a whole number from ${WEEKLY_TARGET_MIN} to ${WEEKLY_TARGET_MAX}.`
    }
  }

  return errors
}
