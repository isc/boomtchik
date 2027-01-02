// "Qui a joué ?": an element is heard, nothing on screen gives it away, and
// the child finds which it was. The rules are those of find.js; only the
// question differs, so its `ask` comes out as
//
//   listen   the element to sound (`target`)
import { askedAs } from './find.js'

export const { create, hit, progress, awake } = askedAs('listen')
