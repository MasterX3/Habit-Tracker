// Small helpers for building and reading habit objects.

import categories from '../data/categories.json'
import { DAILY_TARGET } from './validation.js'

/** Unique id. crypto.randomUUID() exists in all modern browsers (on localhost/https). */
export function createId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID()
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

/** Cleans form values: trims the title, turns target into a number, fixes daily target. */
export function normaliseHabitValues(values) {
  return {
    title: values.title.trim(),
    category: values.category,
    frequency: values.frequency,
    target: values.frequency === 'daily' ? DAILY_TARGET : Number(values.target),
  }
}

/** A complete new habit object from form values. */
export function buildHabit(values, today) {
  return { id: createId(), ...normaliseHabitValues(values), status: 'active', createdAt: today }
}

/** A day can be ticked only from the creation date up to today (no future days). */
export function canCheckIn(habit, date, today) {
  return date >= habit.createdAt && date <= today
}

/** Category object by id, with a fallback for unknown ids. */
export function getCategory(categoryId) {
  return categories.find((category) => category.id === categoryId) ?? categories.at(-1)
}

/** "Every day" or "3× per week". */
export function describeFrequency(habit) {
  return habit.frequency === 'daily' ? 'Every day' : `${habit.target}× per week`
}
