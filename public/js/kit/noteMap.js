// Which element a MIDI note is. A module sends one note per pad zone — head
// and rim, bow and edge, hi-hat open, closed and pedal — and the game only
// asks which element was hit, so every zone of a pad maps to its element.
//
// The defaults are General MIDI's percussion map together with the notes
// Roland modules use for the zones GM has no name for (26 and 22, the hi-hat's
// edge; 58, the rim of tom 3). They are a starting point: a module's notes can
// be reassigned per kit, which is why a pad can be learnt (`learn`), and a
// learnt note wins over a default. The first of each is the pad's main zone,
// the one to play back until the pad is hit (`noteOf`): for the hi-hat, open,
// as it is with no foot on the pedal.
export const DEFAULT_NOTES = {
  kick: [36, 35],
  snare: [38, 40, 37],
  tom1: [48, 50],
  tom2: [45, 47],
  floor: [43, 41, 58],
  hihat: [46, 26, 42, 22, 44],
  crash: [49, 55, 57, 52],
  ride: [51, 59, 53],
}

// `learnt` is { [note]: elementId }, as it is stored.
export function createNoteMap(learnt = {}) {
  const map = new Map()
  for (const [id, notes] of Object.entries(DEFAULT_NOTES)) for (const note of notes) map.set(note, id)
  for (const [note, id] of Object.entries(learnt)) map.set(Number(note), id)
  return map
}

export const learn = (learnt, note, id) => ({ ...learnt, [note]: id })

// The hi-hat closed, whatever its pad last sent: short, for a pulse.
export const CLOSED_HIHAT = 42

// The pedal closing on its own: a hi-hat note, but not what its pad sounds like.
const PEDAL_NOTE = 44

// The notes the kit has sent, the latest first: what `noteOf` plays back.
export const remember = (struck, note) => (note === PEDAL_NOTE ? struck : [note, ...struck.filter((other) => other !== note)])

// The note that makes a module sound an element as its pad does: the last one
// the pad sent — a hi-hat has one open and another closed, a cymbal one for its
// bow and another for its edge, and they do not sound alike — or, before it
// has been hit, its main default.
export function noteOf(map, struck, id) {
  const reaches = (note) => map.get(note) === id
  return struck.find(reaches) ?? DEFAULT_NOTES[id].find(reaches) ?? notesOf(map, id)[0] ?? DEFAULT_NOTES[id][0]
}

// The notes that reach an element, for the settings to show.
export function notesOf(map, id) {
  return [...map].filter(([, el]) => el === id).map(([note]) => note).sort((a, b) => a - b)
}
