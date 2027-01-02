// "Lecture éclair": a note on the staff, and the child hits whose it is. The
// rules are those of find.js; only the question differs, so its `ask` comes out as
//
//   read     the element whose note is shown (`target`)
import { askedAs } from './find.js'

export const { create, hit, progress, awake } = askedAs('read')
