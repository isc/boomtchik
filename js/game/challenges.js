// The challenges, by the `type` a level names. Each is a module of one shape:
//
//   create(level)        → { state, events }
//   hit(state, element, velocity, at) → { state, events }, `velocity` as MIDI
//                          gives it, undefined from a hit that has none, `at` its
//                          time in milliseconds
//   progress(state)      → { index, total, target }, `target` null once over
//   awake(state)         → the elements shown awake
//
// so the page plays any of them without knowing which. Those played in time
// put `round` events out, get `at` since the round's first beat, and have three
// more exports (beat.js):
//
//   end(state)           → { state, events }, once a round has gone by
//   restart(state)       → { state, events }, to play the round again from its start
//   together(state, at)  → the elements to hit at once then, none otherwise
import * as meet from './meet.js'
import * as find from './find.js'
import * as ear from './ear.js'
import * as repeat from './repeat.js'
import * as force from './force.js'
import * as read from './read.js'
import * as beat from './beat.js'
import * as song from './song.js'
import * as tune from './tune.js'

export const CHALLENGES = { meet, find, ear, repeat, force, march: beat, echo: beat, duo: beat, tunnel: beat, ladder: beat, grid: beat, place: meet, home: beat, read, score: beat, rock: beat, concert: beat, song, tune }
