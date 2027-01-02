// "Lecture éclair": a note on the staff, and the child hits whose it is. The
// rules are those of find.js; only the question differs, so its `ask` comes out as
//
//   read     the element whose note is shown (`target`)
import * as find from './find.js'

export { progress, awake } from './find.js'

const written = find.reask((ask) => ({ ...ask, type: 'read' }))

export const create = (level) => written(find.create(level))
export const hit = (state, element) => written(find.hit(state, element))
