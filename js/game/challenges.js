// The challenges, by the `type` a level names. Each is a module of one shape:
//
//   create(level)        → { state, events }
//   hit(state, element)  → { state, events }
//   progress(state)      → { index, total, target }, `target` null once over
//   awake(state)         → the elements that answer when hit
//
// so the page plays any of them without knowing which.
import * as meet from './meet.js'
import * as find from './find.js'

export const CHALLENGES = { meet, find }
