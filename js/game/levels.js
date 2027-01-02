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
// do. `read` is told in beat.js, `staff` and `black`, how it is
// written, in render/track.js. A concert ends it: what has been learnt, in one
// piece.
//
// World 4, "Boom boom tchik": the first real rhythm, a layer at a time. The
// hi-hat is now played by the child, on every beat, over the pulse; then the kick
// is added, or the snare; then all three, faster and faster, and a concert. New to
// the hands, each bar is heard first, and written on the staff all the while.
//
// World 5, "Le groupe": drumming for a band (song.js). It checks its sound first
// (tune.js), then plays one song from end to end, three times harder each: with the
// foot alone, with the rhythm of world 4, with a fill and a cymbal at every turn.
// It opens early, for the pleasure: each of its challenges says after which others
// (`after`), not at the end of all the rest.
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
  levels.map((level) => (level.rounds ? { ...level, elements: [...new Set([PULSE, ...level.rounds.flatMap((round) => Object.keys(round.bars))])] } : level))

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
      bars('score', 92, { snare: '..x.......x.....', kick: ODD }),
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
      bars('score-eighths', 84, { snare: '..xx......xx....', kick: ODD }),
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
      bars('score-black', 96, { snare: '..x...x...x.....', kick: ODD, crash: '..............x.' }),
    ],
  },
  {
    id: 'concert-1',
    type: 'concert',
    window: 150,
    read: true,
    staff: true,
    rounds: [
      bars('concert-signs', 84, { snare: EVEN, kick: ODD }),
      bars('concert-signs', 84, { snare: '..xx......xx....', kick: ODD }),
      bars('concert-signs', 88, { tom1: 'x.x.............', tom2: '....x.x.........', floor: '........x.x.x...' }),
      bars('concert-signs', 88, { snare: '..x...x...xx....', kick: ODD, crash: '..............x.' }),
    ],
  },
]

// Once a bar of four beats, and where the snare answers it.
const FIRST = 'x.......x.......'
const THIRD = '....x.......x...'
const layered = (id, rounds) => ({ id, type: 'rock', window: 150, heard: true, staff: true, rounds })

const ROCK = [
  layered('rock-1', [
    bars('rock-hihat', 96, { hihat: EVERY }),
    bars('rock-kick', 92, { hihat: EVERY, kick: FIRST }),
    bars('rock-kick', 92, { hihat: EVERY, kick: ODD }),
    bars('rock-kick', 96, { hihat: EVERY, kick: ODD }),
  ]),
  layered('rock-2', [
    bars('rock-snare', 92, { hihat: EVERY, snare: THIRD }),
    bars('rock-snare', 92, { hihat: EVERY, snare: EVEN }),
    bars('rock-snare', 96, { hihat: EVERY, snare: EVEN }),
  ]),
  layered('rock-3', [
    bars('rock-three', 88, { hihat: EVERY, snare: THIRD, kick: FIRST }),
    bars('rock-three', 88, { hihat: EVERY, snare: EVEN, kick: ODD }),
    bars('rock-three', 92, { hihat: EVERY, snare: EVEN, kick: ODD }),
  ]),
  {
    id: 'ladder-4',
    type: 'ladder',
    window: 120,
    climb: 8,
    staff: true,
    rounds: Array(6).fill(bars('ladder-rock', 84, { hihat: EVERY, snare: EVEN, kick: ODD })),
  },
  {
    id: 'concert-2',
    type: 'concert',
    window: 150,
    read: true,
    staff: true,
    rounds: [
      bars('concert-rock', 92, { hihat: EVERY, snare: EVEN, kick: ODD }),
      bars('concert-rock', 92, { hihat: EVERY, snare: THIRD, kick: 'x.x.....x.x.....' }),
      bars('concert-rock', 96, { hihat: EVERY, snare: EVEN, kick: ODD }),
      bars('concert-rock', 96, { hihat: 'x.x.x.x.x.x.x...', snare: '..x...x...x.....', kick: 'x...x...x...x.x.', crash: '..............x.' }),
    ],
  },
]

// A song (scripts/songs/): its tempo, its instruments in the order they join, and
// whether each phrase, of four bars, is a verse or a chorus.
const GARAGE = { song: 'garage', band: ['bass', 'guitar', 'keys', 'crowd'], tempo: 96, phrases: ['verse', 'verse', 'chorus', 'verse', 'chorus', 'chorus'] }

// `parts`: what is played in a verse, in a chorus, and, for the song's last chord,
// after the last one.
const playing = (id, says, { song, band, tempo, phrases }, { last, ...parts }, more) => ({
  id,
  type: 'song',
  window: 150,
  song,
  band,
  rounds: phrases.map((phrase, i) => {
    const written = Object.entries(parts[phrase])
    const ending = i === phrases.length - 1 ? written.map(([element, bar]) => [element, bar + (last.includes(element) ? 'x...' : '....')]) : written
    return { says, tempo, bars: Object.fromEntries(ending) }
  }),
  ...more,
})

// Four bars: the same twice, or the same with its last bar given to a fill.
const twice = (bar) => bar + bar
const filled = (bar, fill) => bar + bar.slice(0, 8) + fill
const FILL = { kick: filled(ODD, '........'), snare: filled(EVEN, 'x.x.....'), tom1: filled('.'.repeat(16), '....x...'), floor: filled('.'.repeat(16), '......x.'), crash: `x${'.'.repeat(31)}` }

const along = (by) => ({ says: `tune-${by}`, by, tempo: 96, bars: { snare: EVERY } })

const BAND = [
  { id: 'tune-1', type: 'tune', after: ['ladder-3'], song: 'soundcheck', band: ['bass'], rounds: [along('kit'), along('band'), along('kit'), along('band')] },
  playing('band-1', 'band-kick', GARAGE, { verse: { kick: twice(ODD) }, chorus: { kick: twice(EVERY) }, last: ['kick'] }),
  playing('band-2', 'band-rock', GARAGE, { verse: { kick: twice(ODD), snare: twice(EVEN) }, chorus: { kick: twice(ODD), snare: twice(EVEN), hihat: twice(EVERY) }, last: ['kick'] }, { after: ['band-1', 'rock-3'], staff: true }),
  playing('band-3', 'band-fill', GARAGE, { verse: FILL, chorus: FILL, last: ['kick', 'crash'] }, { staff: true }),
]

export const WORLDS = [WHO_IS_WHO, BEAT, SIGNS, ROCK, BAND].map(inTime)
export const LEVELS = WORLDS.flat()

// Free play, world 0: no goal, everyone awake.
export const FREE_PLAY = { id: 'free', type: 'free', elements: ELEMENT_IDS }

// Everything there is to play.
export const MENU = [FREE_PLAY, ...LEVELS]

// A level opens once the one before it has been finished, or those it names.
export function isOpen(level, stars) {
  const index = LEVELS.indexOf(level)
  const before = level.after ?? (index > 0 ? [LEVELS[index - 1].id] : [])
  return before.every((id) => stars[id] > 0)
}

// Where to go from a level: the one after it, or, while that is still closed, the
// first one open and not finished. Undefined at the end of it all.
export function nextLevel(id, stars) {
  const after = LEVELS[LEVELS.findIndex((level) => level.id === id) + 1]
  if (after && isOpen(after, stars)) return after
  return LEVELS.find((level) => !stars[level.id] && isOpen(level, stars))
}
