// The elements of a drum kit, as the whole app names them. An element is what
// a child hits and what a score asks for: the hi-hat is one, whether it sounds
// open, closed or from the pedal.
//
// Each has a nickname, the sound it makes, which is also how a rhythm is said
// aloud before it is played ("Boom, tchik, Tak, tchik"). Nicknames are the
// same in every language; the real names are in the locale files.
//
// `kind` is the shape, and it is the notation's own rule: drums are round,
// cymbals are crosses — as their noteheads are on a drum staff. `x`, `y` place
// the element on the 800×500 stage the way the kit looks from the stool.
export const ELEMENTS = [
  { id: 'crash', nick: 'Pschitt', kind: 'star', color: '#F07B1E', shade: '#B3560C', r: 36, x: 196, y: 176, tilt: -8, key: 'c' },
  { id: 'hihat', nick: 'Tchik', kind: 'cross', color: '#F4B41A', shade: '#B98205', r: 34, x: 112, y: 306, tilt: 6, key: 'h' },
  { id: 'tom1', nick: 'Tom', kind: 'round', color: '#3FAE5A', shade: '#2A7B3E', r: 36, x: 338, y: 196, tilt: -4, key: 't' },
  { id: 'tom2', nick: 'Tam', kind: 'round', color: '#19A7A3', shade: '#0F7673', r: 36, x: 462, y: 196, tilt: 5, key: 'y' },
  { id: 'ride', nick: 'Ding', kind: 'cross', color: '#E85A9B', shade: '#AD3670', r: 36, x: 646, y: 190, tilt: 10, key: 'r' },
  { id: 'floor', nick: 'Doum', kind: 'round', color: '#7C4DC4', shade: '#57338F', r: 46, x: 572, y: 322, tilt: 4, key: 'f' },
  { id: 'kick', nick: 'Boom', kind: 'round', color: '#2F55C8', shade: '#1E3A91', r: 58, x: 404, y: 356, tilt: -2, key: ' ' },
  { id: 'snare', nick: 'Tak', kind: 'round', color: '#E8452C', shade: '#A92D19', r: 44, x: 250, y: 316, tilt: 0, key: 's' },
]

export const ELEMENT_IDS = ELEMENTS.map((e) => e.id)

const BY_ID = new Map(ELEMENTS.map((e) => [e.id, e]))
export const element = (id) => BY_ID.get(id)

export const DRUMS = ELEMENTS.filter((e) => e.kind === 'round').map((e) => e.id)

// The order the band is met in: the three a first beat is made of, then the
// toms, then the cymbals.
export const GROUPS = [
  ['kick', 'snare', 'hihat'],
  ['tom1', 'tom2', 'floor'],
  ['crash', 'ride'],
]
