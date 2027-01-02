// "Jacques a dit": a few elements play one after the other, and the child
// plays them back from memory, in order and at their own pace.
//
// Pure, like find.js. Events:
//
//   demo     the sequence to play back (`sequence`), `again` when it is shown
//            once more after a slip
//   count    the right element: `count` out of `of` so far
//   slip     another element was hit (`element`): back to the start
//   asleep   one that is not part of the challenge was hit (`element`)
//   hint     enough slips that the next element (`target`) is pointed out
//   correct  the whole sequence was played back, ending on `element`
//   done     the last sequence was: `stars`
import { starsFor } from './stars.js'
import { drawTargets, HINT_AFTER } from './find.js'

// `lengths`: how many elements each sequence has.
export function create({ elements, lengths, random }) {
  const sequences = lengths.map((length) => drawTargets(elements, length, random))
  const state = { elements, sequences, index: 0, step: 0, slips: 0, firstTries: 0 }
  return { state, events: [{ type: 'demo', sequence: sequences[0], again: false }] }
}

// `target` is the next element to play, null once the challenge is over.
export const progress = (state) => ({
  index: state.index,
  total: state.sequences.length,
  target: state.sequences[state.index]?.[state.step] ?? null,
})

export const awake = (state) => state.elements

const hints = (state) => (state.slips >= HINT_AFTER ? [{ type: 'hint', target: progress(state).target }] : [])

export function hit(state, element) {
  const { target, total } = progress(state)
  if (target === null) return { state, events: [] }
  const sequence = state.sequences[state.index]

  if (element !== target) {
    if (!state.elements.includes(element)) return { state, events: [{ type: 'asleep', element }] }
    // No sequence has the same element twice running: this is the stick
    // bouncing on the pad it has just hit, not an answer.
    if (element === sequence[state.step - 1]) return { state, events: [] }
    const next = { ...state, step: 0, slips: state.slips + 1 }
    return { state: next, events: [{ type: 'slip', element }, { type: 'demo', sequence, again: true }, ...hints(next)] }
  }

  const step = state.step + 1
  const count = { type: 'count', element, count: step, of: sequence.length }
  if (step < sequence.length) {
    const next = { ...state, step }
    return { state: next, events: [count, ...hints(next)] }
  }

  const next = { ...state, index: state.index + 1, step: 0, slips: 0, firstTries: state.firstTries + (state.slips === 0 ? 1 : 0) }
  const after =
    next.index === total
      ? { type: 'done', stars: starsFor(next.firstTries / total) }
      : { type: 'demo', sequence: next.sequences[next.index], again: false }
  return { state: next, events: [count, { type: 'correct', element }, after] }
}
