import { describe, it, expect } from 'vitest'
import { create, hit, progress } from '../public/js/game/ear.js'

const TRIO = ['kick', 'snare', 'hihat']

describe('ear', () => {
  it('has the element heard instead of asked for, and then follows the rules of find', () => {
    const { state, events } = create({ elements: TRIO, questions: 3 })
    const [one, two] = state.targets
    expect(events).toEqual([{ type: 'listen', target: one }])
    const next = hit(state, one)
    expect(next.events).toEqual([
      { type: 'correct', element: one, firstTry: true },
      { type: 'listen', target: two },
    ])
    expect(progress(next.state).target).toBe(two)
  })
})
