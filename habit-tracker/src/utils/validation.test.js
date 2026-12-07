import { describe, expect, it } from 'vitest'
import { validateHabit } from './validation.js'

const valid = { title: 'Read 20 pages', category: 'learning', frequency: 'daily', target: 7 }
const existing = [
  { id: '1', title: 'Go to the gym', status: 'active' },
  { id: '2', title: 'Old habit', status: 'archived' },
]

describe('validateHabit', () => {
  it('accepts valid values', () => {
    expect(validateHabit(valid, existing)).toEqual({})
  })

  it('requires a title of 2–50 characters', () => {
    expect(validateHabit({ ...valid, title: '   ' }).title).toBe('Title is required.')
    expect(validateHabit({ ...valid, title: 'a' }).title).toMatch(/at least/)
    expect(validateHabit({ ...valid, title: 'x'.repeat(51) }).title).toMatch(/at most/)
  })

  it('rejects duplicate titles, ignoring case and spaces', () => {
    expect(validateHabit({ ...valid, title: ' go to THE gym ' }, existing).title).toMatch(/already/)
  })

  it('allows a habit to keep its own title and to reuse an archived title', () => {
    expect(validateHabit({ ...valid, title: 'Go to the gym' }, existing, '1')).toEqual({})
    expect(validateHabit({ ...valid, title: 'Old habit' }, existing)).toEqual({})
  })

  it('checks the category and frequency', () => {
    const errors = validateHabit({ ...valid, category: 'cooking', frequency: 'monthly' })
    expect(errors.category).toBeDefined()
    expect(errors.frequency).toBeDefined()
  })

  it('requires a weekly target from 1 to 6', () => {
    const weekly = { ...valid, frequency: 'weekly' }
    expect(validateHabit({ ...weekly, target: '3' })).toEqual({})
    expect(validateHabit({ ...weekly, target: '0' }).target).toBeDefined()
    expect(validateHabit({ ...weekly, target: '7' }).target).toBeDefined()
    expect(validateHabit({ ...weekly, target: '2.5' }).target).toBeDefined()
    expect(validateHabit({ ...weekly, target: '' }).target).toBeDefined()
  })

  it('requires target 7 for daily habits', () => {
    expect(validateHabit({ ...valid, target: 3 }).target).toBeDefined()
  })
})
