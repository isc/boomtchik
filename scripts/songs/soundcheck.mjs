// The bass alone, a note a beat: four to count, then eight to play with
// (game/tune.js). With the very sound it has in the songs, whose delay this tells.
import garage from './garage.mjs'

const COUNT = 4
const PLAYED = 8
const { gain, effects, parts } = garage.stems.bass
const notes = Array.from({ length: COUNT + PLAYED }, (_, beat) => [beat, 0.45, beat < COUNT ? 45 : 33, 112])

export default { tempo: 96, beats: COUNT + PLAYED + 1, stems: { bass: { gain, effects, parts: [{ ...parts[0], notes }] } } }
