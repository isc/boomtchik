// World 2, "Le battement": an element to hit in time, with a pulse that Tchik
// walks to. In "Marcher au pas" there is a hit on every beat; in "L'écho" a bar
// is heard first, then played back without the pulse ever stopping. Both are
// rounds of one shape (levels.js):
//
//   element  what to hit
//   tempo    beats per minute
//   bar      the rhythm, a character per half beat: `x` is a hit, the last
//            never is one — the round is over there
//
// and the level says how far from its beat a hit may fall (`window`, in
// milliseconds) and whether the bar is heard first (`heard`).
//
// Pure, like find.js: the time of a hit comes with it (`at`), in milliseconds
// from the first beat of the bar, and the page calls `end` once the bar has
// gone by. Events:
//
//   round    a round to play: `target`, `tempo`, `beats` the bar lasts,
//            `notes` the beats to hit, `heard`, and `again` on a second try
//   struck   a hit, at `beat`, nearest to `note`: `timing` is 'right', 'early',
//            'late', or 'extra' when that note has been hit already
//   along    a hit outside the bar: joining in while the pulse counts in
//   astray   another element was hit (`element`)
//   unsteady too little of it was in time, the round comes back: `why` is
//            'fast', 'slow' or 'missed'
//   onward   still too little the second time: on to the next all the same
//   correct  the round came out right enough
//   done     the last round is over: `stars`, and `offset`, how late the hits
//            fell as a rule, in milliseconds (null without any)
import { starsFor } from './stars.js'

// Who walks the pulse.
export const PULSE = 'hihat'

// A round with less than this in time is played again, once, with EASE more
// room round each beat.
export const ENOUGH = 0.5
export const EASE = 30
// A second hit this soon after another is the stick bouncing.
export const BOUNCE_MS = 80

const notesOf = (bar) => [...bar].flatMap((step, i) => (step === 'x' ? [i / 2] : []))

const current = (state) => state.rounds[state.index]

const roundEvent = (state) => {
  const { element, tempo, bar } = current(state)
  return { type: 'round', target: element, tempo, beats: bar.length / 2, notes: notesOf(bar), heard: state.heard, again: state.tries > 0 }
}

// `hits`: those of the round being played, as { at, offset, note, timing }.
// `offsets`: those of every hit so far that was near a beat of its own. `score`: the share
// of each round over that was in time, added up.
export function create({ elements, rounds, window, heard = false }) {
  const state = { elements, rounds, window, heard, index: 0, tries: 0, hits: [], offsets: [], score: 0 }
  return { state, events: [roundEvent(state)] }
}

// `target` is null once the challenge is over.
export const progress = (state) => ({ index: state.index, total: state.rounds.length, target: current(state)?.element ?? null })

// The pulse's character among them: it is seen and heard, though not to be hit.
export const awake = (state) => state.elements

export function hit(state, element, velocity, at) {
  const { target } = progress(state)
  if (target === null) return { state, events: [] }
  if (element !== target) return { state, events: [{ type: 'astray', element }] }

  const { tempo, bar } = current(state)
  const beatMs = 60000 / tempo
  const beat = at / beatMs
  const notes = notesOf(bar)
  if (beat < notes[0] - 0.5 || beat > notes.at(-1) + 0.5) return { state, events: [{ type: 'along', element }] }
  if (state.hits.length && at - state.hits.at(-1).at < BOUNCE_MS) return { state, events: [] }

  const note = notes.reduce((best, n) => (Math.abs(beat - n) < Math.abs(beat - best) ? n : best))
  const offset = at - note * beatMs
  const taken = state.hits.some((h) => h.note === note && h.timing === 'right')
  const timing = taken ? 'extra' : Math.abs(offset) <= state.window + EASE * state.tries ? 'right' : offset < 0 ? 'early' : 'late'
  return {
    state: { ...state, hits: [...state.hits, { at, offset, note, timing }], offsets: taken ? state.offsets : [...state.offsets, offset] },
    events: [{ type: 'struck', element, beat, note, timing }],
  }
}

// The round being played, from its start: what was hit in it is forgotten.
export function restart(state) {
  const next = { ...state, hits: [] }
  return { state: next, events: [roundEvent(next)] }
}

// What went wrong most.
function why(hits, notes) {
  const late = hits.filter((h) => h.timing === 'late').length
  const fast = hits.filter((h) => h.timing === 'early' || h.timing === 'extra').length
  if (notes.length - hits.length > Math.max(late, fast)) return 'missed'
  return late > fast ? 'slow' : 'fast'
}

function median(values) {
  if (!values.length) return null
  return [...values].sort((a, b) => a - b)[values.length >> 1]
}

// The bar has gone by. Hits to spare count against it as misses do: hammering
// away falls on every beat, but is not in time.
export function end(state) {
  const { target, total } = progress(state)
  if (target === null) return { state, events: [] }
  const notes = notesOf(current(state).bar)
  const ratio = state.hits.filter((h) => h.timing === 'right').length / Math.max(notes.length, state.hits.length)

  if (ratio < ENOUGH && state.tries === 0) {
    const next = { ...state, tries: 1, hits: [] }
    return { state: next, events: [{ type: 'unsteady', why: why(state.hits, notes) }, roundEvent(next)] }
  }

  const next = { ...state, index: state.index + 1, tries: 0, hits: [], score: state.score + ratio }
  const after =
    next.index === total
      ? { type: 'done', stars: starsFor(next.score / total), offset: median(next.offsets) }
      : roundEvent(next)
  return { state: next, events: [ratio < ENOUGH ? { type: 'onward' } : { type: 'correct', element: target }, after] }
}
