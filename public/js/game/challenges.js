// The challenges, by the `type` a level names. Each is a module of one shape:
//
//   create(level)        → { state, events }
//   hit(state, element, velocity) → { state, events }, `velocity` as MIDI gives
//                          it, undefined from a hit that has none
//   progress(state)      → { index, total, target }, `target` null once over
//   awake(state)         → the elements that answer when hit
//
// so the page plays any of them without knowing which.
import * as meet from './meet.js'
import * as find from './find.js'
import * as ear from './ear.js'
import * as repeat from './repeat.js'
import * as force from './force.js'

export const CHALLENGES = { meet, find, ear, repeat, force }
