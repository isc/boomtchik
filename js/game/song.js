// World 5, "Le groupe": a whole song, the child its drummer. Its rounds are the
// song's phrases, of beat.js's shape, and run on without a stop: nothing is played
// again, and none is counted in but the first. What the drums are worth is heard
// in the band, which starts with one player: each phrase played right enough
// brings the next one in, each that was not sends one away, the first excepted.
//
// Pure, and hit by hit beat.js itself, but for an element that is not written: a
// drummer may add a cymbal. Events besides beat.js's own:
//
//   round    as there, with the `players` of the band, and `follows` for a phrase
//            that runs on from the last
//   band     `players` of the band now play, `joined` or not
//   finale   the last phrase is over, `players` being there to the end
import * as beat from './beat.js'
import { starsFor } from './stars.js'

export const { progress, awake, together } = beat

const phrase = (state) => ({ ...beat.roundEvent(state), players: state.players, follows: state.index > 0 })

// `level.band`: its players, in the order they join.
export function create(level) {
  const { state } = beat.create(level)
  const song = { ...state, level, players: 1 }
  return { state: song, events: [phrase(song)] }
}

export const restart = ({ level }) => create(level)

export function hit(state, element, velocity, at) {
  const { state: next, events } = beat.hit(state, element, velocity, at)
  return { state: next, events: events.map((event) => (event.type === 'astray' ? { type: 'along', element, before: false } : event)) }
}

export function end(state) {
  const { target, total } = progress(state)
  if (target === null) return { state, events: [] }
  const ratio = beat.ratioOf(state)
  const joined = ratio >= beat.ENOUGH
  const players = Math.min(state.level.band.length, Math.max(1, state.players + (joined ? 1 : -1)))
  const next = { ...state, players, index: state.index + 1, hits: [], over: [], score: state.score + ratio }
  const band = players === state.players ? [] : [{ type: 'band', players, joined }]
  if (next.index < total) return { state: next, events: [...band, phrase(next)] }
  return { state: next, events: [...band, { type: 'finale', players }, { type: 'done', stars: starsFor(next.score / total), offset: beat.median(next.offsets) }] }
}
