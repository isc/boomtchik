// "Qui a joué ?": an element is heard, nothing on screen gives it away, and
// the child finds which it was. The rules are those of find.js; only the
// question differs, so its `ask` comes out as
//
//   listen   the element to sound (`target`)
import * as find from './find.js'

export { progress, awake } from './find.js'

const heard = find.reask((ask) => ({ ...ask, type: 'listen' }))

export const create = (level) => heard(find.create(level))
export const hit = (state, element) => heard(find.hit(state, element))
