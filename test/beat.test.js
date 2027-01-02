import { describe, it, expect } from 'vitest'
import { create, hit, end, restart, progress, BOUNCE_MS, EASE } from '../public/js/game/beat.js'

// At 120 a beat lasts 500 ms.
const march = (rounds = 1) => ({ window: 120, rounds: Array.from({ length: rounds }, () => ({ element: 'snare', tempo: 120, bar: 'x.x.x.x.' })) })

// Plays hits at these times, and returns the state and the timing of each.
function play(state, times, element = 'snare') {
  const timings = []
  for (const at of times) {
    const out = hit(state, element, 100, at)
    state = out.state
    timings.push(...out.events.map((e) => e.timing ?? e.type))
  }
  return { state, timings }
}
const types = (events) => events.map((e) => e.type)

describe('a hit in time', () => {
  it('opens with the round to play', () => {
    expect(create(march()).events).toEqual([
      { type: 'round', target: 'snare', tempo: 120, beats: 4, notes: [0, 1, 2, 3], heard: false, again: false },
    ])
  })

  it('is right near its beat, and early or late further off', () => {
    expect(play(create(march()).state, [-60, 620, 870, 1690]).timings).toEqual(['right', 'right', 'early', 'late'])
  })

  it('falls on half beats too', () => {
    const { state } = create({ window: 120, heard: true, rounds: [{ element: 'snare', tempo: 120, bar: 'xxx...x.' }] })
    expect(play(state, [0, 250, 500, 1500]).timings).toEqual(['right', 'right', 'right', 'right'])
  })

  it('does not count outside the bar', () => {
    const { state, timings } = play(create(march()).state, [-1000, -500, 1800])
    expect(timings).toEqual(['along', 'along', 'along'])
    expect(state.hits).toEqual([])
  })

  it('ignores a stick that bounces', () => {
    expect(play(create(march()).state, [0, BOUNCE_MS - 1]).timings).toEqual(['right'])
  })

  it('does not take another element for an answer', () => {
    expect(play(create(march()).state, [0], 'kick').timings).toEqual(['astray'])
  })
})

describe('the end of a round', () => {
  it('goes on to the next when enough was in time', () => {
    const { state } = play(create(march(2)).state, [0, 500])
    const after = end(state)
    expect(types(after.events)).toEqual(['correct', 'round'])
    expect(progress(after.state)).toEqual({ index: 1, total: 2, target: 'snare' })
  })

  it('comes back once, with more room, then goes on all the same', () => {
    const late = [170, 670, 1170, 1670]
    const again = end(play(create({ ...march(), window: 150 }).state, late).state)
    expect(again.events).toMatchObject([{ type: 'unsteady', why: 'slow' }, { type: 'round', again: true }])
    expect(play(again.state, [150 + EASE]).timings).toEqual(['right'])
    const over = end(again.state)
    expect(types(over.events)).toEqual(['onward', 'done'])
    expect(over.events[1].stars).toBe(1)
    expect(progress(over.state).target).toBe(null)
  })

  it('says what went wrong', () => {
    const unsteady = (times) => end(play(create(march()).state, times).state).events[0].why
    expect(unsteady([])).toBe('missed')
    expect(unsteady([-200, 300, 800, 1300])).toBe('fast')
    expect(unsteady([200, 700, 1200, 1700])).toBe('slow')
  })

  it('can be started over, without what was hit in it', () => {
    const { state, events } = restart(play(create(march()).state, [0, 200]).state)
    expect(types(events)).toEqual(['round'])
    expect(types(end(play(state, [0, 500, 1000, 1500]).state).events)).toEqual(['correct', 'done'])
  })

  it('does not reward hammering', () => {
    const everywhere = Array.from({ length: 20 }, (_, i) => i * 90)
    expect(end(play(create(march()).state, everywhere).state).events[0]).toEqual({ type: 'unsteady', why: 'fast' })
  })

  it('gives three stars for a clean march, and how late it was as a rule', () => {
    const { state } = play(create(march()).state, [30, 540, 1020, 1530])
    expect(end(state).events.at(-1)).toEqual({ type: 'done', stars: 3, offset: 30 })
  })
})
