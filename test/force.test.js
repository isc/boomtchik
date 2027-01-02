import { describe, it, expect } from 'vitest'
import { create, hit, progress, SOFT_MAX, LOUD_MIN, EASE } from '../public/js/game/force.js'

const start = (questions = 4) => create({ elements: ['kick', 'snare', 'floor'], questions })
const target = (state) => progress(state).target

describe('force', () => {
  it('asks for soft and loud in turn, and takes a hit that is as asked', () => {
    let { state, events } = start()
    const asked = [events[0].force]
    for (const velocity of [SOFT_MAX, LOUD_MIN, SOFT_MAX]) {
      ;({ state, events } = hit(state, target(state), velocity))
      expect(events[0]).toMatchObject({ type: 'correct', firstTry: true })
      asked.push(events[1].force)
    }
    expect(asked).toEqual(['soft', 'loud', 'soft', 'loud'])
    ;({ events } = hit(state, target(state), LOUD_MIN))
    expect(events.at(-1)).toMatchObject({ type: 'done', stars: 3 })
  })

  it('asks again when the hit is too loud, or too soft, and counts the miss', () => {
    let { state, events } = start()
    const first = target(state)
    ;({ state, events } = hit(state, first, 120))
    expect(events).toEqual([{ type: 'force', element: first, force: 'soft' }])
    ;({ state, events } = hit(state, first, 20))
    expect(events[0]).toMatchObject({ type: 'correct', firstTry: false })
    ;({ state, events } = hit(state, target(state), 20))
    expect(events[0]).toMatchObject({ type: 'force', force: 'loud' })
  })

  it('moves the limit closer at each miss, so that any hit ends up taken', () => {
    let { state, events } = start()
    const first = target(state)
    ;({ state, events } = hit(state, first, SOFT_MAX + EASE))
    expect(events[0].type).toBe('force')
    ;({ state, events } = hit(state, first, SOFT_MAX + EASE))
    expect(events[0].type).toBe('correct')
  })

  it('points the element out to a child who was too loud, then lost it', () => {
    let { state, events } = start()
    ;({ state } = hit(state, target(state), 120))
    ;({ state } = hit(state, target(state), 120))
    const other = state.elements.find((e) => e !== target(state))
    ;({ events } = hit(state, other, 50))
    expect(events).toEqual([
      { type: 'wrong', element: other, hinted: true },
      { type: 'hint', target: target(state) },
    ])
  })

  it('takes a hit that has no velocity as it comes', () => {
    const { state } = start()
    expect(hit(state, target(state)).events[0].type).toBe('correct')
  })
})
