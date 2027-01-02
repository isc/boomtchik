// The challenges, in the order they open.
//
// World 1, "Qui est qui ?". Each group
// of the band is met, then looked for among everyone met so far, at last by the
// real names alone, without the nicknames. Then, with everyone known, by ear,
// from memory, and by how hard they are hit.
//
// World 2, "Le battement" (beat.js): walking in step, with the sticks then with
// the foot; giving a bar back, in whole beats then with halves; two elements in
// turn, then at once; keeping on through a silence; and a tempo that climbs, or
// slows down, for as long as the child follows it. The tempo is
// lively: a slow pulse is harder to a young child than a quick one.
//
// World 3, "Les signes": a rhythm read from the grid, a line for each element;
// then everyone's place on the drum staff, met, seen from the grid, and looked
// for from a single black note; and bars read from the staff. Three elements at a
// time, in the three spaces a child who reads the treble clef knows as fa, la and
// do. `read`, `staff` and `black` are told in beat.js and render/track.js.
//
// `says` is the kind of voice line that gives a level's instruction, where
// each element has its own (locale/fr.js); a round of world 2 names its line whole.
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

// A hit on every beat, on every other one, and on those in between.
const steps = (beats) => 'x.'.repeat(beats)
const EVERY = steps(8)
const ODD = 'x...'.repeat(4)
const EVEN = '..x.'.repeat(4)

// One element to hit: `says` is the kind of line that names it.
const one = (says, element, tempo, bar, more) => ({ says: `${says}-${element}`, tempo, bars: { [element]: bar }, ...more })
// The pulse silent for `alone` beats, after four and before four more.
const tunnel = (element, tempo, alone) => one('tunnel', element, tempo, steps(alone + 8), { quiet: [4, 4 + alone] })

const BEAT = [
  {
    id: 'march-1',
    type: 'march',
    window: 150,
    rounds: [one('march', 'snare', 108, EVERY), one('march', 'floor', 108, EVERY), one('march', 'tom1', 116, EVERY), one('march', 'snare', 124, EVERY)],
  },
  {
    id: 'march-2',
    type: 'march',
    window: 150,
    rounds: [one('march', 'kick', 100, EVERY), one('march', 'kick', 108, EVERY), one('march', 'kick', 116, EVERY)],
  },
  {
    id: 'echo-1',
    type: 'echo',
    window: 150,
    heard: true,
    rounds: [one('echo', 'snare', 104, 'x.x.x.x.'), one('echo', 'snare', 104, 'x.x.x...'), one('echo', 'floor', 104, 'x...x.x.'), one('echo', 'floor', 104, 'x.x...x.')],
  },
  {
    id: 'echo-2',
    type: 'echo',
    window: 120,
    heard: true,
    rounds: [one('echo', 'snare', 92, 'x.x.xxx.'), one('echo', 'snare', 92, 'xxx.x.x.'), one('echo', 'tom1', 92, 'x.xxx.x.'), one('echo', 'tom1', 92, 'xxx.xxx.')],
  },
  {
    id: 'duo-1',
    type: 'duo',
    window: 150,
    heard: true,
    rounds: [
      { says: 'turns-hands', tempo: 104, bars: { snare: 'x.x.....x.x.....', floor: '....x.x.....x.x.' } },
      { says: 'turns-hands', tempo: 104, bars: { snare: ODD, floor: EVEN } },
      { says: 'turns-foot', tempo: 100, bars: { snare: '....x.x.....x.x.', kick: 'x.x.....x.x.....' } },
      { says: 'turns-foot', tempo: 100, bars: { snare: EVEN, kick: ODD } },
    ],
  },
  {
    id: 'tunnel-1',
    type: 'tunnel',
    window: 150,
    rounds: [tunnel('snare', 108, 2), tunnel('snare', 108, 4), tunnel('floor', 116, 4), tunnel('kick', 108, 4)],
  },
  {
    id: 'ladder-1',
    type: 'ladder',
    window: 120,
    climb: 8,
    rounds: Array(6).fill({ says: 'ladder-up', tempo: 100, bars: { snare: EVERY } }),
  },
  {
    id: 'duo-2',
    type: 'duo',
    window: 150,
    heard: true,
    rounds: [
      { says: 'both-hands', tempo: 100, bars: { snare: ODD, floor: ODD } },
      { says: 'both-hands', tempo: 100, bars: { snare: EVERY, floor: EVERY } },
      { says: 'both-foot', tempo: 100, bars: { snare: ODD, kick: ODD } },
      { says: 'foot-and-snare', tempo: 100, bars: { snare: EVEN, kick: EVERY } },
    ],
  },
  {
    id: 'tunnel-2',
    type: 'tunnel',
    window: 150,
    rounds: [tunnel('snare', 112, 6), tunnel('snare', 112, 8), tunnel('kick', 108, 6), tunnel('floor', 120, 8)],
  },
  {
    id: 'ladder-2',
    type: 'ladder',
    window: 150,
    climb: -8,
    rounds: Array(5).fill({ says: 'ladder-down', tempo: 108, bars: { floor: EVERY } }),
  },
  {
    id: 'ladder-3',
    type: 'ladder',
    window: 120,
    climb: 8,
    rounds: Array(6).fill({ says: 'ladder-duo', tempo: 92, bars: { snare: EVEN, kick: ODD } }),
  },
]

// Who plays in a challenge in time: the pulse, and everyone it writes a note for.
const inTime = (levels) =>
  levels.map((level) => (level.rounds ? { ...level, elements: [PULSE, ...new Set(level.rounds.flatMap((round) => Object.keys(round.bars)))] } : level))

const SPACES = ['kick', 'floor', 'snare']
const UPPER = ['tom2', 'tom1', 'hihat']
// Everyone is known by now: whoever is hit instead says its name.
const places = (id, elements) => ({ id, type: 'place', says: 'place', staff: true, elements, known: ELEMENT_IDS })
const reading = (id, elements, questions) => ({ id, type: 'read', staff: true, black: true, elements, questions })
const bars = (says, tempo, bars) => ({ says, tempo, bars })

const SIGNS = [
  {
    id: 'grid-1',
    type: 'grid',
    window: 150,
    read: true,
    rounds: [
      bars('grid', 96, { snare: EVEN, kick: ODD }),
      bars('grid', 96, { snare: '....x.x.....x.x.', kick: 'x.x.....x.x.....' }),
      bars('grid', 96, { snare: '..x.x.....x.x...', kick: 'x.......x.......' }),
      bars('grid', 100, { snare: '..x...x...x.....', kick: 'x...x...x.......' }),
    ],
  },
  {
    id: 'grid-2',
    type: 'grid',
    window: 150,
    read: true,
    rounds: [
      bars('grid-three', 92, { snare: 'x.x.............', tom1: '....x.x.........', floor: '........x.x.x...' }),
      bars('grid-three', 92, { tom1: 'x.x.............', snare: '....x.x.........', floor: '........x.x.x.x.' }),
      bars('grid-three', 92, { snare: '..x.......x.....', floor: '......x.......x.', kick: ODD }),
      bars('grid-three', 96, { snare: '..x.x.....x.x...', floor: '......x.......x.', kick: 'x.......x.......' }),
    ],
  },
  places('place-1', SPACES),
  {
    id: 'home-1',
    type: 'home',
    window: 150,
    read: true,
    staff: 'glide',
    rounds: [
      bars('home', 92, { snare: EVEN, kick: ODD }),
      bars('home', 92, { snare: '..x.x.....x.x...', kick: 'x.......x.......' }),
      bars('home', 96, { snare: '..x.......x.....', floor: '......x.......x.', kick: ODD }),
    ],
  },
  reading('read-1', SPACES, 6),
  {
    id: 'score-1',
    type: 'score',
    window: 150,
    read: true,
    staff: true,
    rounds: [
      bars('score', 92, { snare: 'x.x.x...x.x.x...' }),
      bars('score', 92, { snare: '..x.......x.....', kick: 'x...x...x...x...' }),
      bars('score', 92, { snare: 'x.x.....x.x.....', floor: '....x.......x...' }),
      bars('score', 96, { snare: '....x.......x...', floor: '..x.......x.....', kick: 'x.......x.......' }),
    ],
  },
  places('place-2', UPPER),
  reading('read-2', [...SPACES, ...UPPER], 8),
  {
    id: 'score-2',
    type: 'score',
    window: 120,
    read: true,
    staff: true,
    rounds: [
      bars('score-eighths', 84, { snare: 'x.x.xxx.x.x.xxx.' }),
      bars('score-eighths', 84, { snare: 'xxx.xxx.x.x.x...' }),
      bars('score-eighths', 84, { snare: '..xx......xx....', kick: 'x...x...x...x...' }),
      bars('score-eighths', 84, { tom1: 'xxx.............', snare: '....xxx.........', floor: '........xxx.x...' }),
    ],
  },
  places('place-3', ['ride', 'crash']),
  reading('read-3', ELEMENT_IDS, 10),
  {
    id: 'score-3',
    type: 'score',
    window: 150,
    read: true,
    staff: true,
    black: true,
    rounds: [
      bars('score-black', 92, { snare: EVEN, kick: ODD }),
      bars('score-black', 92, { tom1: 'x.x.............', snare: '....x.x.........', floor: '........x.x.x...' }),
      bars('score-black', 92, { snare: '..x.......x.....', floor: '......x.......x.', kick: ODD }),
      bars('score-black', 96, { snare: '..x...x...x.....', kick: 'x...x...x...x...', crash: '..............x.' }),
    ],
  },
]

export const WORLDS = [WHO_IS_WHO, inTime(BEAT), inTime(SIGNS)]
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
