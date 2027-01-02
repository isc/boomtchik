// "La balance": what a band does before it plays, and how late this device's own
// sounds come out. The child plays along with the pulse, which the kit sounds
// itself, then with the bass, which the device sounds: a child is as early or as
// late on the one as on the other, so what differs is the device's doing.
//
// Pure, its rounds are beat.js's, each with who it is played along with (`by`:
// 'kit' or 'band'), and as the delay is what is looked for, any hit nearer to its
// note than to another is in time. One event of its own:
//
//   tuned    the band is heard `delay` milliseconds late
import * as beat from './beat.js'

export const { awake, hit, progress, together } = beat

// Fewer hits than this along with either, or half of them further than SPREAD from
// their middle, and nothing is measured: a guess would be worse than none.
const ENOUGH_HITS = 8
const SPREAD_MS = 70
// More is no delay that is known of.
const MOST_MS = 400

const by = (state) => state.rounds[state.index].by
const named = ({ state, events }) => ({ state, events: events.map((event) => (event.type === 'round' ? { ...event, by: by(state) } : event)) })

// `played`: how late each hit was on its note, along with either.
export function create(level) {
  const { state, events } = beat.create({ ...level, window: 60000 / level.rounds[0].tempo / 2 })
  return named({ state: { ...state, played: { kit: [], band: [] } }, events })
}

export const restart = (state) => named(beat.restart(state))

// How late the band is, or null when that cannot be told. Over half a beat late, a
// hit was taken for the next note, early.
export function delayOf({ kit, band }, beatMs) {
  const middles = [kit, band].map((offsets) => {
    const middle = beat.median(offsets)
    return offsets.length >= ENOUGH_HITS && beat.median(offsets.map((offset) => Math.abs(offset - middle))) <= SPREAD_MS ? middle : null
  })
  if (middles.includes(null)) return null
  const gap = middles[1] - middles[0]
  const late = gap < -SPREAD_MS ? gap + beatMs : gap
  return late > MOST_MS ? null : Math.max(0, Math.round(late))
}

export function end(state) {
  if (progress(state).target === null) return { state, events: [] }
  const beatMs = 60000 / state.rounds[state.index].tempo
  const heard = state.hits.filter((h) => h.timing === 'right').map((h) => h.at - h.note * beatMs)
  const played = { ...state.played, [by(state)]: [...state.played[by(state)], ...heard] }
  const after = named(beat.end({ ...state, played }))
  const delay = progress(after.state).target === null ? delayOf(played, beatMs) : null
  // The player's own habit is the one along with the kit.
  const events = after.events.map((event) => (event.type === 'done' ? { ...event, offset: beat.median(played.kit) } : event))
  return { ...after, events: delay === null ? events : [{ type: 'tuned', delay }, ...events] }
}
