import { describe, it, expect } from 'vitest'
import { create, hit, progress } from '../public/js/game/repeat.js'
import { HINT_AFTER } from '../public/js/game/find.js'

const TRIO = ['kick', 'snare', 'hihat']
const start = (lengths) => create({ elements: TRIO, lengths })
const target = (state) => progress(state).target
// Neither the element expected nor the one just played.
const slip = (state) => TRIO.find((e) => e !== target(state) && e !== state.sequences[state.index][state.step - 1])

describe('repeat', () => {
  it('shows a sequence, counts it played back, and shows the next', () => {
    let { state, events } = start([2, 3])
    const [[a, b], second] = state.sequences
    expect(events).toEqual([{ type: 'demo', sequence: [a, b], again: false }])
    ;({ state, events } = hit(state, a))
    expect(events).toEqual([{ type: 'count', element: a, count: 1, of: 2 }])
    ;({ state, events } = hit(state, b))
    expect(events).toEqual([
      { type: 'count', element: b, count: 2, of: 2 },
      { type: 'correct', element: b },
      { type: 'demo', sequence: second, again: false },
    ])
    expect(second).toHaveLength(3)
  })

  it('starts the sequence over after a slip, and shows it again', () => {
    let { state, events } = start([3])
    const sequence = state.sequences[0]
    ;({ state } = hit(state, sequence[0]))
    const wrong = slip(state)
    ;({ state, events } = hit(state, wrong))
    expect(events).toEqual([
      { type: 'slip', element: wrong },
      { type: 'demo', sequence, again: true },
    ])
    expect(target(state)).toBe(sequence[0])
  })

  it('does not take a bounce on the pad just hit for an answer', () => {
    let { state, events } = start([2])
    const [a, b] = state.sequences[0]
    ;({ state } = hit(state, a))
    ;({ state, events } = hit(state, a))
    expect(events).toEqual([])
    expect(target(state)).toBe(b)
  })

  it('lets an element that is not part of the challenge stay quiet, without a slip', () => {
    const { state } = start([2])
    const after = hit(state, 'ride')
    expect(after.events).toEqual([{ type: 'asleep', element: 'ride' }])
    expect(after.state).toBe(state)
  })

  it('points out each element in turn after enough slips', () => {
    let { state, events } = start([2])
    const [a, b] = state.sequences[0]
    for (let i = 0; i < HINT_AFTER; i++) ({ state, events } = hit(state, slip(state)))
    expect(events.at(-1)).toEqual({ type: 'hint', target: a })
    ;({ state, events } = hit(state, a))
    expect(events.at(-1)).toEqual({ type: 'hint', target: b })
  })

  it('gives three stars for a clean run, one when every sequence took a slip', () => {
    for (const [slips, stars] of [
      [0, 3],
      [1, 1],
    ]) {
      let { state, events } = start([2, 2, 3])
      while (target(state)) {
        while (state.slips < slips) ({ state } = hit(state, slip(state)))
        ;({ state, events } = hit(state, target(state)))
      }
      expect(events.at(-1)).toEqual({ type: 'done', stars })
      expect(hit(state, 'kick').events).toEqual([])
    }
  })
})
