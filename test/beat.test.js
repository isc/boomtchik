import { describe, it, expect } from 'vitest'
import { create, hit, end, restart, together, progress, BOUNCE_MS, EASE } from '../public/js/game/beat.js'

// At 120 a beat lasts 500 ms.
const march = (rounds = 1) => ({ window: 120, rounds: Array.from({ length: rounds }, () => ({ says: 'march-snare', tempo: 120, bars: { snare: 'x.x.x.x.' } })) })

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
      {
        type: 'round',
        says: 'march-snare',
        tempo: 120,
        quiet: null,
        heard: false,
        read: false,
        beats: 4,
        elements: ['snare'],
        notes: [0, 1, 2, 3].map((beat) => ({ beat, element: 'snare' })),
        again: false,
      },
    ])
  })

  it('is right near its beat, and early or late further off', () => {
    expect(play(create(march()).state, [-60, 620, 870, 1690]).timings).toEqual(['right', 'right', 'early', 'late'])
  })

  it('falls on half beats too', () => {
    const { state } = create({ window: 120, heard: true, rounds: [{ tempo: 120, bars: { snare: 'xxx...x.' } }] })
    expect(play(state, [0, 250, 500, 1500]).timings).toEqual(['right', 'right', 'right', 'right'])
  })

  it('does not count outside the bar', () => {
    const { state, timings } = play(create(march()).state, [-1000, -500, 1800])
    expect(timings).toEqual(['along', 'along', 'along'])
    expect(state.hits).toEqual([])
  })

  it('says once to wait for the count, when it is played over', () => {
    const over = (state) => end(play(state, [-2000, -1500, -1000, 0, 500, 1000, 1500]).state)
    const first = over(create(march(3)).state)
    expect(types(first.events)).toEqual(['correct', 'eager', 'round'])
    expect(types(over(first.state).events)).toEqual(['correct', 'round'])
  })

  it('does not mind one hit during the count, even one that bounces', () => {
    expect(types(end(play(create(march(2)).state, [-1000, -970, 0, 500, 1000, 1500]).state).events)).toEqual(['correct', 'round'])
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

describe('a bar to read', () => {
  it('is heard on the second try only', () => {
    const { state, events } = create({ ...march(), read: true })
    expect(events[0]).toMatchObject({ read: true, heard: false })
    expect(end(state).events[1]).toMatchObject({ type: 'round', again: true, heard: true })
  })
})

describe('a tunnel', () => {
  it('does not tell how the hits inside it fall', () => {
    const { state } = create({ window: 120, rounds: [{ tempo: 120, bars: { snare: 'x.x.x.x.' }, quiet: [1, 3] }] })
    const hidden = [0, 510, 1010, 1510].map((at) => hit(state, 'snare', 100, at).events[0].hidden)
    expect(hidden).toEqual([false, true, true, false])
  })
})

describe('two elements', () => {
  const duo = (snare, kick) => create({ window: 120, rounds: [{ tempo: 120, bars: { snare, kick } }] })
  const playBoth = (state, hits) => hits.reduce((s, [at, element]) => hit(s, element, 100, at).state, state)

  it('takes each for its own notes', () => {
    const { state } = duo('..x...x.', 'x...x...')
    const out = playBoth(state, [[0, 'kick'], [500, 'snare'], [1000, 'snare'], [1500, 'snare']])
    expect(out.hits.map((h) => h.timing)).toEqual(['right', 'right', 'stray', 'right'])
  })

  it('takes both at once, one not being the bounce of the other', () => {
    const { state } = duo('x.x.', 'x.x.')
    const out = playBoth(state, [[0, 'kick'], [20, 'snare'], [490, 'snare'], [510, 'kick']])
    expect(end(out).events[1].stars).toBe(3)
  })

  it('knows when both are to be hit at once', () => {
    const { state } = duo('..x...x.', 'x.x.x.x.')
    expect(together(state, 480)).toEqual(['snare', 'kick'])
    expect(together(state, 1020)).toEqual([])
    expect(together(state, -2000)).toEqual([])
  })

  it('asks to listen again when the wrong one is hit', () => {
    const { state } = duo('..x...x.', 'x...x...')
    expect(end(playBoth(state, [[0, 'snare'], [500, 'kick'], [1000, 'snare'], [1500, 'kick']])).events[0].why).toBe('missed')
  })
})

describe('a tempo that follows the child', () => {
  const ladder = (climb) => create({ ...march(3), climb }).state
  const clean = (tempo) => [0, 1, 2, 3].map((beat) => (beat * 60000) / tempo)

  it('goes one step on after a clean round, and judges on the new tempo', () => {
    const first = end(play(ladder(8), clean(120)).state)
    expect(first.events).toMatchObject([{ type: 'tempo', faster: true, clean: true, elements: ['snare'] }, { type: 'round', tempo: 128 }])
    expect(play(first.state, clean(128)).timings).toEqual(['right', 'right', 'right', 'right'])
  })

  it('goes back a step when it was too much, without playing the round again', () => {
    const { state, events } = end(ladder(8))
    expect(events).toMatchObject([{ type: 'tempo', faster: false, clean: false }, { type: 'round', tempo: 112, again: false }])
    expect(progress(state).index).toBe(1)
  })

  it('stays where it is in between', () => {
    expect(end(play(ladder(8), [0, 500]).state).events).toMatchObject([{ type: 'correct' }, { type: 'round', tempo: 120 }])
  })

  it('goes down as well', () => {
    expect(end(play(ladder(-8), clean(120)).state).events).toMatchObject([{ type: 'tempo', faster: false }, { tempo: 112 }])
  })
})
