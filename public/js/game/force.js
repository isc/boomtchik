// "Fort et doux": an element to hit very softly, or very hard. Finding it is
// find.js; how hard it was hit is judged here. Its `ask` also carries
// `force`, 'soft' or 'loud', and one event is added:
//
//   force    the right element, but not as asked (`force`, as in `ask`)
import * as find from './find.js'

export { progress, awake } from './find.js'

// MIDI velocities, 1 to 127. Between the two is neither soft nor loud. Each
// miss on a question brings the limit EASE closer: pads and arms differ, and
// no one stays stuck on a question.
export const SOFT_MAX = 55
export const LOUD_MIN = 85
export const EASE = 15

// A finger on the glass or a key has no velocity: it is taken as it comes.
function asAsked(force, velocity, tries) {
  if (velocity === undefined) return true
  return force === 'soft' ? velocity <= SOFT_MAX + EASE * tries : velocity >= LOUD_MIN - EASE * tries
}

// Soft and loud take turns: each is easiest to feel right after the other.
const forceAt = (index) => (index % 2 ? 'loud' : 'soft')

const forced = find.reask((ask, { index }) => ({ ...ask, force: forceAt(index) }))

export const create = (level) => forced(find.create(level))

export function hit(state, element, velocity, at) {
  const force = forceAt(state.index)
  if (element === find.progress(state).target && !asAsked(force, velocity, state.tries)) {
    return { state: { ...state, tries: state.tries + 1 }, events: [{ type: 'force', element, force }] }
  }
  return forced(find.hit(state, element, velocity, at))
}
