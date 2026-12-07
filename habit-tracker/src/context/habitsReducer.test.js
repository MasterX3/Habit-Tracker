import { describe, expect, it } from 'vitest'
import { habitsReducer, initialHabitsState } from './habitsReducer.js'

const habit = { id: 'h1', title: 'Read', category: 'learning', frequency: 'daily', target: 7, status: 'active', createdAt: '2026-11-01' }
const other = { ...habit, id: 'h2', title: 'Run' }

const withHabits = {
  habits: [habit, other],
  checkIns: [
    { habitId: 'h1', date: '2026-11-28' },
    { habitId: 'h2', date: '2026-11-28' },
  ],
}

describe('habitsReducer', () => {
  it('adds a habit without changing the old state', () => {
    const next = habitsReducer(initialHabitsState, { type: 'ADD_HABIT', habit })
    expect(next.habits).toEqual([habit])
    expect(initialHabitsState.habits).toEqual([])
    expect(next).not.toBe(initialHabitsState)
  })

  it('updates only the matching habit', () => {
    const next = habitsReducer(withHabits, { type: 'UPDATE_HABIT', id: 'h1', changes: { title: 'Read more' } })
    expect(next.habits[0].title).toBe('Read more')
    expect(next.habits[1]).toBe(other)
    expect(withHabits.habits[0].title).toBe('Read')
  })

  it('changes the status', () => {
    const next = habitsReducer(withHabits, { type: 'SET_STATUS', id: 'h2', status: 'paused' })
    expect(next.habits[1].status).toBe('paused')
  })

  it('toggles a check-in on and off', () => {
    const action = { type: 'TOGGLE_CHECK_IN', habitId: 'h1', date: '2026-11-29' }
    const added = habitsReducer(withHabits, action)
    expect(added.checkIns).toHaveLength(3)
    const removed = habitsReducer(added, action)
    expect(removed.checkIns).toEqual(withHabits.checkIns)
  })

  it('deletes a habit together with its check-ins', () => {
    const next = habitsReducer(withHabits, { type: 'DELETE_HABIT', id: 'h1' })
    expect(next.habits).toEqual([other])
    expect(next.checkIns).toEqual([{ habitId: 'h2', date: '2026-11-28' }])
  })

  it('throws on an unknown action', () => {
    expect(() => habitsReducer(withHabits, { type: 'NOPE' })).toThrow()
  })
})
