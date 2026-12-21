// "La rencontre": the band's members introduce themselves one at a time, and
// the child hits each a few times to get to know where it is.
//
// Pure, like find.js. Events:
//
//   present  the next element introduces itself (`target`), and asks for `of` hits
//   count    the target was hit: `count` out of `of` so far
//   met      the target has had all its hits
//   wrong    an element met already was hit (`element`), which will name itself
//   asleep   one not met yet was hit (`element`): it has nothing to say
//   done     everyone has been met: `stars`
import { starsFor } from './stars.js'

export const HITS_EACH = 3

// `known`: the elements met in earlier challenges.
export function create({ elements, known = [] }) {
  const state = { elements, known, index: 0, count: 0, missed: 0 }
  return { state, events: [{ type: 'present', target: elements[0], of: HITS_EACH }] }
}

// `target` is null once the challenge is over.
export const progress = (state) => ({ index: state.index, total: state.elements.length, target: state.elements[state.index] ?? null })

// Those met before, those met so far, and the one introducing itself.
export const awake = (state) => [...state.known, ...state.elements.slice(0, state.index + 1)]

export function hit(state, element) {
  const { target } = progress(state)
  if (target === null) return { state, events: [] }

  if (element !== target) {
    const type = awake(state).includes(element) ? 'wrong' : 'asleep'
    return { state: { ...state, missed: state.missed + 1 }, events: [{ type, element }] }
  }

  const count = state.count + 1
  const events = [{ type: 'count', element, count, of: HITS_EACH }]
  if (count < HITS_EACH) return { state: { ...state, count }, events }

  const next = { ...state, index: state.index + 1, count: 0 }
  const upcoming = progress(next)
  const good = upcoming.total * HITS_EACH
  events.push(
    { type: 'met', element },
    upcoming.target === null
      ? { type: 'done', stars: starsFor(good / (good + state.missed)) }
      : { type: 'present', target: upcoming.target, of: HITS_EACH },
  )
  return { state: next, events }
}
