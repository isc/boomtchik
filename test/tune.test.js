import { describe, it, expect } from 'vitest'
import { create, delayOf, end, hit } from '../public/js/game/tune.js'

const BEAT = 625
const along = (by) => ({ says: `tune-${by}`, by, tempo: 96, bars: { snare: 'x.'.repeat(8) } })
const level = { elements: ['hihat', 'snare'], rounds: [along('kit'), along('band')] }

// A whole round, each hit this late on its beat.
const play = (state, offsets) => offsets.reduce((now, offset, beat) => hit(now, 'snare', 100, beat * BEAT + offset).state, state)
const even = (late) => [late - 20, late + 15, late, late - 10, late + 20, late, late + 5, late - 5]

describe('the soundcheck', () => {
  it('says who each round is played along with', () => {
    const { state, events } = create(level)
    expect(events[0].by).toBe('kit')
    expect(end(play(state, even(0))).events.at(-1)).toMatchObject({ type: 'round', by: 'band' })
  })

  it('finds how late the band is, whatever the habits of who plays', () => {
    const first = end(play(create(level).state, even(-40)))
    const { events } = end(play(first.state, even(140)))
    expect(events[0]).toEqual({ type: 'tuned', delay: 180 })
    expect(events.at(-1)).toMatchObject({ type: 'done', stars: 3, offset: -40 })
  })

  it('says nothing of a delay it could not measure', () => {
    const first = end(play(create(level).state, even(0)))
    const { events } = end(play(first.state, [100, -250, 30, 280, -120, 200, -300, 0]))
    expect(events.some((event) => event.type === 'tuned')).toBe(false)
  })

  it('needs enough hits, and never goes back in time', () => {
    expect(delayOf({ kit: even(0), band: even(90).slice(0, 5) }, BEAT)).toBe(null)
    expect(delayOf({ kit: even(10), band: even(-5) }, BEAT)).toBe(0)
  })

  it('tells a delay of over half a beat, when hits seem early on the next', () => {
    const twice = { ...level, rounds: [...level.rounds, ...level.rounds] }
    const { events } = [0, 350, 0, 350].reduce(({ state }, late) => end(play(state, even(late))), create(twice))
    expect(events[0]).toEqual({ type: 'tuned', delay: 350 })
  })
})
