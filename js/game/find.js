// "Tape sur…": the voice names an element, the child finds it on the kit.
//
// Pure: a state and a hit in, the next state and what happened out, as events
// the page turns into pictures and voice.
//
//   ask      the next element to find (`target`)
//   correct  the target was hit; `firstTry` when nothing else was hit before
//   wrong    another element was hit (`element`), which will name itself;
//            `hinted` once the target is being pointed out
//   asleep   an element not met yet was hit (`element`): it has nothing to say
//   hint     enough misses that the target is now shown
//   done     the last one was found: `stars`, `firstTries` out of `questions`
import { CROSSTALK_MS } from '../midi/crosstalk.js'
import { starsFor } from './stars.js'

// Misses on one question before the target is pointed out.
export const HINT_AFTER = 2
// The same wrong element again this soon, in milliseconds, is the stick bouncing
// and not a second try: no one has had time to hear what was hit. Longer than in
// time (beat.js), where a hit this close may be meant.
export const BOUNCE_MS = 200

// Every element comes up before any comes back, and never twice in a row: a
// child who has just found the snare is not asked for it again at once.
export function drawTargets(elements, questions, random = Math.random) {
  const targets = []
  while (targets.length < questions) {
    const bag = shuffle(elements, random)
    if (bag.length > 1 && bag[0] === targets.at(-1)) bag.push(bag.shift())
    targets.push(...bag)
  }
  return targets.slice(0, questions)
}

function shuffle(list, random) {
  const out = [...list]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

export function create({ elements, questions, random }) {
  const targets = drawTargets(elements, questions, random)
  // `missed`: the last wrong hit, as { element, velocity, at }.
  const state = { elements, targets, index: 0, tries: 0, firstTries: 0, missed: null }
  return { state, events: [{ type: 'ask', target: targets[0] }] }
}

// `target` is null once the challenge is over.
export const progress = (state) => ({ index: state.index, total: state.targets.length, target: state.targets[state.index] ?? null })

// Everyone the questions are drawn from, and no one else.
export const awake = (state) => state.elements

export function hit(state, element, velocity, at) {
  const { target } = progress(state)
  if (target === null) return { state, events: [] }

  if (element !== target) {
    if (element === state.missed?.element && at - state.missed.at < BOUNCE_MS) return { state, events: [] }
    const tries = state.tries + 1
    const hinted = tries >= HINT_AFTER
    const events = [state.elements.includes(element) ? { type: 'wrong', element, hinted } : { type: 'asleep', element }]
    if (hinted) events.push({ type: 'hint', target })
    return { state: { ...state, tries, missed: { element, velocity, at } }, events }
  }

  // A single miss that was only this hit shaking a neighbour, reported first, is
  // no miss: the reverse of the echo that midi/crosstalk.js holds back.
  const firstTry = state.tries === 0 || (state.tries === 1 && at - state.missed?.at < CROSSTALK_MS && state.missed.velocity < velocity)
  const next = { ...state, index: state.index + 1, firstTries: state.firstTries + (firstTry ? 1 : 0), tries: 0 }
  const upcoming = progress(next)
  const after =
    upcoming.target === null
      ? { type: 'done', stars: starsFor(next.firstTries / upcoming.total), firstTries: next.firstTries, questions: upcoming.total }
      : { type: 'ask', target: upcoming.target }
  return { state: next, events: [{ type: 'correct', element, firstTry }, after] }
}

// For the challenges that only put the question another way: their results are
// these, with each `ask` rewritten.
export const reask = (rewrite) => ({ state, events }) => ({
  state,
  events: events.map((event) => (event.type === 'ask' ? rewrite(event, state) : event)),
})

// The same challenge, its question under another name.
export function askedAs(type) {
  const renamed = reask((ask) => ({ ...ask, type }))
  return { progress, awake, create: (level) => renamed(create(level)), hit: (...args) => renamed(hit(...args)) }
}
