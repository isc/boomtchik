// What a MIDI message from a drum module says, or null when it says nothing
// the app reads. Pure: bytes in, an event out.
//
// A module sends its own Note Off a moment after every hit (the TD-02 does so
// 0.1 s later): a pad has no "release", so they are dropped here.
const NOTE_ON = 0x90
const POLY_PRESSURE = 0xa0
const CONTROL_CHANGE = 0xb0
// The hi-hat pedal's position, sent before each hi-hat note. On the TD-02 it
// runs from 0, open, to 90, closed.
const FOOT_CONTROLLER = 4

export function parseMidi(data) {
  if (!data || data.length < 3) return null
  const [status, a, b] = data
  switch (status & 0xf0) {
    case NOTE_ON:
      return b > 0 ? { type: 'hit', note: a, velocity: b } : null
    case POLY_PRESSURE:
      // A cymbal grabbed by its edge, and let go.
      return { type: 'choke', note: a, held: b > 0 }
    case CONTROL_CHANGE:
      return a === FOOT_CONTROLLER ? { type: 'pedal', value: b } : null
    default:
      return null
  }
}
