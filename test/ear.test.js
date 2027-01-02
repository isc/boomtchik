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

  it('knows when a hit fell, and so a stick that bounces', () => {
    const { state } = create({ elements: TRIO, questions: 3 })
    const other = TRIO.find((e) => e !== progress(state).target)
    const missed = hit(state, other, 90, 1000)
    expect(missed.events).toHaveLength(1)
    expect(hit(missed.state, other, 60, 1040).events).toEqual([])
  })
})
