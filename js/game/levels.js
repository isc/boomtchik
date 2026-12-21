// World 1, "Qui est qui ?": the challenges in the order they open. Each group
// of the band is met, then looked for among everyone met so far; the last
// challenge asks by the real names alone, without the nicknames.
//
// `says` is the kind of voice line that gives a level's instruction
// (locale/fr.js has one of each kind per element).
import { GROUPS, ELEMENT_IDS } from '../kit/elements.js'

// Everyone met once the first `n` groups have been.
const met = (n) => GROUPS.slice(0, n).flat()

export const LEVELS = [
  { id: 'meet-1', type: 'meet', says: 'meet', elements: GROUPS[0], known: met(0) },
  { id: 'find-1', type: 'find', says: 'find', elements: met(1), questions: 6 },
  { id: 'meet-2', type: 'meet', says: 'meet', elements: GROUPS[1], known: met(1) },
  { id: 'find-2', type: 'find', says: 'find', elements: met(2), questions: 8 },
  { id: 'meet-3', type: 'meet', says: 'meet', elements: GROUPS[2], known: met(2) },
  { id: 'find-3', type: 'find', says: 'find', elements: met(3), questions: 10 },
  { id: 'find-real', type: 'find', says: 'real', elements: met(3), questions: 10 },
]

// Free play, world 0: no goal, everyone awake.
export const FREE_PLAY = { id: 'free', type: 'free', elements: ELEMENT_IDS }

// What the menu offers, in its order.
export const MENU = [FREE_PLAY, ...LEVELS]

// A level opens once the one before it has been finished.
export function isOpen(level, stars) {
  const index = LEVELS.indexOf(level)
  return index <= 0 || (stars[LEVELS[index - 1].id] ?? 0) > 0
}
