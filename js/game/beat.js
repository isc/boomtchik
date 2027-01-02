// World 2, "Le battement": hitting in time, with a pulse that Tchik walks to,
// and the bars of the worlds after it, written and layered, played the same way.
// Every such challenge is made of rounds of one shape (levels.js):
//
//   says   the voice line that gives the instruction
//   tempo  beats per minute
//   bars   the rhythm of each element to hit, a character per half beat: `x` is
//          a hit, and the last never is one — the round is over there
//   quiet  the beats the pulse is silent for, [first, one past the last]: a
//          tunnel the child walks through alone
//
// and the level says how far from its beat a hit may fall (`window`, in
// milliseconds), whether the bar is heard first (`heard`) or read from the page
// (`read`: heard only on a second try), and, when the tempo follows the child, by
// how much it changes after a clean round (`climb`).
//
// Pure, like find.js: the time of a hit comes with it (`at`), in milliseconds
// from the first beat of the bar, and the page calls `end` once the bar has
// gone by. Events:
//
//   round    a round to play: `says`, `tempo`, `quiet`, `heard`, `read`, as above;
//            `beats` the bar lasts, `elements` to hit, `notes` as
//            { beat, element }, and `again` on a second try
//   struck   a hit, at `beat`, nearest to the element's `note`: `timing` is
//            'right', 'early', 'late', 'extra' when that note has been hit
//            already, or 'stray' when it is over half a beat away; `hidden`
//            in a tunnel, where the child is not told
//   along    a hit outside the bar: `before` it, while it is heard or counted in,
//            or after
//   eager    the count-in was played over (EAGER hits): told once a challenge
//            that it is to be waited for
//   astray   an element that is not to be hit was (`element`)
//   unsteady too little of it was in time, the round comes back: `why` is
//            'fast', 'slow' or 'missed'
//   onward   still too little, and no second try left: on all the same
//   correct  the round came out right enough, `elements` hit
//   tempo    the next round is `faster`, or slower: a step on after a `clean`
//            one, with its `elements`, or a step back
//   done     the last round is over: `stars`, and `offset`, how late the hits
//            fell as a rule, in milliseconds (null without any)
import { starsFor } from './stars.js'

// Who walks the pulse.
export const PULSE = 'hihat'
// Beats it counts in, always right before the child's turn: a bar to be heard is
// heard before them.
export const COUNT_IN = 4
// Hits during one count-in that are no longer a slip.
const EAGER = 2

// A round with less than this in time is played again, once, with EASE more
// room round each beat; where the tempo follows the child, it goes one step
// back instead, and one step on after a round worth three stars.
export const ENOUGH = 0.5
export const EASE = 30
// A second hit on the same element this soon after another is the stick, or the
// pedal, bouncing: a beginner's comes back later than a drummer's. Well under the
// quickest notes written, eighths over 300 ms apart.
export const BOUNCE_MS = 150

const notesOf = ({ bars }) =>
  Object.entries(bars)
    .flatMap(([element, bar]) => [...bar].flatMap((step, i) => (step === 'x' ? [{ beat: i / 2, element }] : [])))
    .sort((a, b) => a.beat - b.beat)

// The beat of the note that is the nearest.
const nearest = (notes, beat) => notes.map((n) => n.beat).reduce((best, n) => (Math.abs(beat - n) < Math.abs(beat - best) ? n : best), Infinity)

const current = (state) => state.rounds[state.index]
const tempoOf = (state) => current(state).tempo + state.shift

export function roundEvent(state) {
  const { says, bars, quiet = null } = current(state)
  return {
    type: 'round',
    says,
    tempo: tempoOf(state),
    quiet,
    heard: state.heard || (state.read && state.tries > 0),
    read: state.read,
    beats: Object.values(bars)[0].length / 2,
    elements: Object.keys(bars),
    notes: notesOf(current(state)),
    again: state.tries > 0,
  }
}

// `shift`: how far the tempo has moved from the one written. `hits`: those of
// the round being played, as { element, at, note, timing }. `offsets`: those of
// every hit so far that was near a note of its own. `score`: the share of each
// round over that was in time, added up. `over`: the hits over the count-in
// of this round, as { element, at }; `told`, whether it has been said to wait for it.
export function create({ elements, rounds, window, heard = false, read = false, climb = 0 }) {
  const state = { elements, rounds, window, heard, read, climb, index: 0, tries: 0, shift: 0, hits: [], over: [], told: false, offsets: [], score: 0 }
  return { state, events: [roundEvent(state)] }
}

// `target` is null once the challenge is over.
export const progress = (state) => ({
  index: state.index,
  total: state.rounds.length,
  target: current(state) ? Object.keys(current(state).bars)[0] : null,
})

// The pulse's character among them: it is seen and heard, even when not to be hit.
export const awake = (state) => state.elements

function timingOf(state, offset, beatMs, taken) {
  if (Math.abs(offset) > beatMs / 2) return 'stray'
  if (taken) return 'extra'
  if (Math.abs(offset) <= state.window + EASE * state.tries) return 'right'
  return offset < 0 ? 'early' : 'late'
}

// The elements to hit at once at this time, if several are.
export function together(state, at) {
  if (progress(state).target === null) return []
  const beat = (at * tempoOf(state)) / 60000
  const near = notesOf(current(state)).filter((n) => Math.abs(n.beat - beat) < 0.5)
  const elements = near.filter((n) => n.beat === nearest(near, beat)).map((n) => n.element)
  return elements.length > 1 ? elements : []
}

const bounced = (hits, element, at) => hits.some((h) => h.element === element && at - h.at < BOUNCE_MS)

export function hit(state, element, velocity, at) {
  if (progress(state).target === null) return { state, events: [] }
  if (!(element in current(state).bars)) return { state, events: [{ type: 'astray', element }] }

  const beatMs = 60000 / tempoOf(state)
  const beat = at / beatMs
  const notes = notesOf(current(state))
  const before = beat < notes[0].beat - 0.5
  if (before || beat > notes.at(-1).beat + 0.5) {
    if (bounced(state.over, element, at)) return { state, events: [] }
    const counted = before && beat > -COUNT_IN - 0.5 ? [{ element, at }] : []
    return { state: { ...state, over: [...state.over, ...counted] }, events: [{ type: 'along', element, before }] }
  }
  if (bounced(state.hits, element, at)) return { state, events: [] }

  const note = nearest(notes.filter((n) => n.element === element), beat)
  const offset = at - note * beatMs
  const timing = timingOf(state, offset, beatMs, state.hits.some((h) => h.element === element && h.note === note && h.timing === 'right'))
  const { quiet } = current(state)
  const hidden = Boolean(quiet) && note >= quiet[0] && note < quiet[1]
  return {
    state: {
      ...state,
      hits: [...state.hits, { element, at, note, timing }],
      offsets: timing === 'extra' || timing === 'stray' ? state.offsets : [...state.offsets, offset],
    },
    events: [{ type: 'struck', element, beat, note, timing, hidden }],
  }
}

// The round being played, from its start: what was hit in it is forgotten.
export function restart(state) {
  const next = { ...state, hits: [], over: [] }
  return { state: next, events: [roundEvent(next)] }
}

// What went wrong most.
function why(hits, notes) {
  const count = (...timings) => hits.filter((h) => timings.includes(h.timing)).length
  const late = count('late')
  const fast = count('early', 'extra')
  if (notes.length - count('right', 'early', 'late') > Math.max(late, fast)) return 'missed'
  return late > fast ? 'slow' : 'fast'
}

export function median(values) {
  if (!values.length) return null
  return [...values].sort((a, b) => a - b)[values.length >> 1]
}

// The share of the round that was in time. Hits to spare count against it as
// misses do: hammering away falls on every beat, but is not in time.
export const ratioOf = (state) => state.hits.filter((h) => h.timing === 'right').length / Math.max(notesOf(current(state)).length, state.hits.length)

// The bar has gone by.
export function end(state) {
  const { target, total } = progress(state)
  if (target === null) return { state, events: [] }
  const elements = Object.keys(current(state).bars)
  const notes = notesOf(current(state))
  const ratio = ratioOf(state)
  const enough = ratio >= ENOUGH
  const told = state.told || state.over.length >= EAGER
  const eager = told && !state.told ? [{ type: 'eager' }] : []
  const fresh = { hits: [], over: [], told }

  if (!enough && state.tries === 0 && !state.climb) {
    const next = { ...state, ...fresh, tries: 1 }
    return { state: next, events: [{ type: 'unsteady', why: why(state.hits, notes) }, ...eager, roundEvent(next)] }
  }

  const verdict = enough ? { type: 'correct', elements } : { type: 'onward' }
  const next = { ...state, ...fresh, index: state.index + 1, tries: 0, score: state.score + ratio }
  if (next.index === total) {
    return { state: next, events: [verdict, { type: 'done', stars: starsFor(next.score / total), offset: median(next.offsets) }] }
  }
  const clean = starsFor(ratio) === 3
  const change = clean ? state.climb : enough ? 0 : -state.climb
  next.shift += change
  return { state: next, events: [change ? { type: 'tempo', faster: change > 0, clean, elements } : verdict, ...eager, roundEvent(next)] }
}
