import { describe, it, expect } from 'vitest'
import { create as createMeet, hit as meetHit, progress, awake, HITS_EACH } from '../public/js/game/meet.js'

describe('meet', () => {
  it('presents each element in turn and counts its hits', () => {
    let { state, events } = createMeet({ elements: ['kick', 'snare'] })
    expect(events).toEqual([{ type: 'present', target: 'kick', of: HITS_EACH }])
    for (let i = 1; i < HITS_EACH; i++) {
      ;({ state, events } = meetHit(state, 'kick'))
      expect(events).toEqual([{ type: 'count', element: 'kick', count: i, of: HITS_EACH }])
    }
    ;({ state, events } = meetHit(state, 'kick'))
    expect(events).toEqual([
      { type: 'count', element: 'kick', count: HITS_EACH, of: HITS_EACH },
      { type: 'met', element: 'kick' },
      { type: 'present', target: 'snare', of: HITS_EACH },
    ])
    expect(progress(state)).toEqual({ index: 1, total: 2, target: 'snare' })
  })

  it('lets an element already met name itself, and one still asleep stay quiet', () => {
    let { state, events } = createMeet({ elements: ['tom1', 'tom2'], known: ['kick'] })
    expect(awake(state)).toEqual(['kick', 'tom1'])
    ;({ state, events } = meetHit(state, 'kick'))
    expect(events).toEqual([{ type: 'wrong', element: 'kick' }])
    ;({ state, events } = meetHit(state, 'tom2'))
    expect(events).toEqual([{ type: 'asleep', element: 'tom2' }])
    for (let i = 0; i < HITS_EACH; i++) ({ state } = meetHit(state, 'tom1'))
    ;({ state, events } = meetHit(state, 'tom1'))
    expect(events).toEqual([{ type: 'wrong', element: 'tom1' }])
  })

  it('gives three stars for a clean meeting, fewer as wrong hits pile up', () => {
    const run = (wrong) => {
      let { state } = createMeet({ elements: ['kick'] })
      let events
      for (let i = 0; i < wrong; i++) ({ state } = meetHit(state, 'snare'))
      for (let i = 0; i < HITS_EACH; i++) ({ state, events } = meetHit(state, 'kick'))
      return events.at(-1)
    }
    expect(run(0)).toEqual({ type: 'done', stars: 3 })
    expect(run(2)).toEqual({ type: 'done', stars: 2 })
    expect(run(5)).toEqual({ type: 'done', stars: 1 })
  })
})
