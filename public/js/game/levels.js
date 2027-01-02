// The challenges, in the order they open.
//
// World 1, "Qui est qui ?". Each group
// of the band is met, then looked for among everyone met so far, at last by the
// real names alone, without the nicknames. Then, with everyone known, by ear,
// from memory, and by how hard they are hit.
//
// World 2, "Le battement" (beat.js): walking in step, with the sticks then with
// the foot, and giving a bar back, in whole beats then with halves. The tempo is
// lively: a slow pulse is harder to a young child than a quick one.
//
// `says` is the kind of voice line that gives a level's instruction, where
// each element has its own (locale/fr.js).
import { DRUMS, GROUPS, ELEMENT_IDS } from '../kit/elements.js'
import { PULSE } from './beat.js'

// Everyone met once the first `n` groups have been.
const met = (n) => GROUPS.slice(0, n).flat()

// By ear, without the two that are easily taken for another: the middle tom
// and the ride.
const DISTINCT = ELEMENT_IDS.filter((id) => id !== 'tom2' && id !== 'ride')

const WHO_IS_WHO = [
  { id: 'meet-1', type: 'meet', says: 'meet', elements: GROUPS[0], known: met(0) },
  { id: 'find-1', type: 'find', says: 'find', elements: met(1), questions: 6 },
  { id: 'meet-2', type: 'meet', says: 'meet', elements: GROUPS[1], known: met(1) },
  { id: 'find-2', type: 'find', says: 'find', elements: met(2), questions: 8 },
  { id: 'meet-3', type: 'meet', says: 'meet', elements: GROUPS[2], known: met(2) },
  { id: 'find-3', type: 'find', says: 'find', elements: met(3), questions: 10 },
  { id: 'find-real', type: 'find', says: 'real', elements: met(3), questions: 10 },
  { id: 'ear-1', type: 'ear', elements: met(1), questions: 6 },
  { id: 'repeat-1', type: 'repeat', elements: met(1), lengths: [2, 2, 3, 3] },
  // A soft cymbal is hard to get out of a beginner's stick: drums only.
  { id: 'force-1', type: 'force', elements: DRUMS, questions: 8 },
  { id: 'ear-2', type: 'ear', elements: DISTINCT, questions: 8 },
  { id: 'repeat-2', type: 'repeat', elements: met(3), lengths: [2, 3, 3, 4, 4] },
]

// Eight beats, a hit on each.
const STEPS = 'x.x.x.x.x.x.x.x.'

const BEAT = [
  {
    id: 'march-1',
    type: 'march',
    window: 150,
    rounds: [
      { element: 'snare', tempo: 108, bar: STEPS },
      { element: 'floor', tempo: 108, bar: STEPS },
      { element: 'tom1', tempo: 116, bar: STEPS },
      { element: 'snare', tempo: 124, bar: STEPS },
    ],
  },
  {
    id: 'march-2',
    type: 'march',
    window: 150,
    rounds: [
      { element: 'kick', tempo: 100, bar: STEPS },
      { element: 'kick', tempo: 108, bar: STEPS },
      { element: 'kick', tempo: 116, bar: STEPS },
    ],
  },
  {
    id: 'echo-1',
    type: 'echo',
    window: 150,
    rounds: [
      { element: 'snare', tempo: 104, bar: 'x.x.x.x.' },
      { element: 'snare', tempo: 104, bar: 'x.x.x...' },
      { element: 'floor', tempo: 104, bar: 'x...x.x.' },
      { element: 'floor', tempo: 104, bar: 'x.x...x.' },
    ],
  },
  {
    id: 'echo-2',
    type: 'echo',
    window: 120,
    rounds: [
      { element: 'snare', tempo: 92, bar: 'x.x.xxx.' },
      { element: 'snare', tempo: 92, bar: 'xxx.x.x.' },
      { element: 'tom1', tempo: 92, bar: 'x.xxx.x.' },
      { element: 'tom1', tempo: 92, bar: 'xxx.xxx.' },
    ],
  },
].map((level) => ({
  ...level,
  says: level.type,
  heard: level.type === 'echo',
  elements: [PULSE, ...new Set(level.rounds.map((round) => round.element))],
}))

export const WORLDS = [WHO_IS_WHO, BEAT]
export const LEVELS = WORLDS.flat()

// Free play, world 0: no goal, everyone awake.
export const FREE_PLAY = { id: 'free', type: 'free', elements: ELEMENT_IDS }

// Everything there is to play.
export const MENU = [FREE_PLAY, ...LEVELS]

// A level opens once the one before it has been finished.
export function isOpen(level, stars) {
  const index = LEVELS.indexOf(level)
  return index <= 0 || (stars[LEVELS[index - 1].id] ?? 0) > 0
}
