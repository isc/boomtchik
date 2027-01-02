// The drum staff: where each element is written (docs/conception.md §5), and a
// bar engraved on it. Only what the game writes: quarters, eighths and their
// rests, hands with their stems up, feet with theirs down. Returns SVG markup,
// for the track to place.
import { element } from '../kit/elements.js'
import { n } from './cast.js'

// From one line to the next.
export const GAP = 15
// The top line.
export const TOP = 120
export const BOTTOM = TOP + 4 * GAP
// Room for the clef and the time signature.
export const CLEF = 92
const STEM = 2.6 * GAP

// In half gaps down from the top line: even on a line, odd between two.
const STEPS = { crash: -2, hihat: -1, ride: 0, tom1: 1, tom2: 2, snare: 3, floor: 5, kick: 7 }
const FEET = ['kick']

export const staffY = (id) => TOP + (STEPS[id] * GAP) / 2

export const lines = (width) =>
  [0, 1, 2, 3, 4].map((i) => `<line x1="2" x2="${width - 2}" y1="${TOP + i * GAP}" y2="${TOP + i * GAP}"/>`).join('')
export const barline = (x) => `<line x1="${x}" x2="${x}" y1="${TOP}" y2="${BOTTOM}"/>`
export const clef = `<path class="staff-clef" d="M18 ${TOP + GAP}v${2 * GAP}M28 ${TOP + GAP}v${2 * GAP}"/>`
export const signature = `<text class="staff-time" x="56" y="${TOP + 2 * GAP - 2}">4</text><text class="staff-time" x="56" y="${BOTTOM - 2}">4</text>`

// A notehead: round for a drum, a cross for a cymbal, as the characters are;
// the halo behind is shown once it has been hit in time.
export function head(id) {
  const ledger = STEPS[id] < -1 ? '<line class="staff-ledger" x1="-16" x2="16"/>' : ''
  const shape = element(id).kind === 'round' ? '<ellipse rx="10" ry="7.5" transform="rotate(-20)"/>' : '<path d="M-7-7 7 7M7-7-7 7"/>'
  return `<circle class="staff-halo" r="17"/>${ledger}<g class="staff-head" style="--own:${element(id).color}">${shape}</g>`
}

// What is written on each beat, for the hands and for the feet: `halves`, the
// elements on the beat and on its second half. Pure.
export function beatsOf(notes, beats) {
  return Array.from({ length: beats }, (_, beat) => {
    const voice = (feet) => [beat, beat + 0.5].map((at) => notes.filter((note) => note.beat === at && FEET.includes(note.element) === feet).map((note) => note.element))
    const [hands, feet] = [voice(false), voice(true)]
    const played = [0, 1].map((half) => hands[half].length + feet[half].length > 0)
    // Silent for both: a rest, a quarter or, before the second half, an eighth.
    const rest = played[0] ? null : played[1] ? 'eighth' : 'quarter'
    return { hands, feet, rest }
  })
}

const REST = {
  quarter: '<path d="M-4-17 5-6Q-4 0 6 10Q-7 5-1 17"/>',
  eighth: '<circle cx="-4" cy="-6" r="2"/><path d="M-4-5Q2-3 6-8L0 12"/>',
}

// The stems of one voice on one beat, `xs` where its halves are, `up` or down.
function stems(halves, xs, up) {
  const way = up ? -1 : 1
  const at = (x) => n(x - way * 9.5)
  const ys = halves.flat().map(staffY)
  if (!ys.length) return ''
  const end = (up ? Math.min(...ys) : Math.max(...ys)) + way * STEM
  const stem = halves.map((ids, half) => {
    if (!ids.length) return ''
    const from = ids.map(staffY)
    return `<path d="M${at(xs[half])} ${up ? Math.max(...from) : Math.min(...from)}V${end}"/>`
  })
  const [first, second] = halves.map((ids) => ids.length > 0)
  const beam = first && second ? `<path class="staff-beam" d="M${at(xs[0])} ${end}H${at(xs[1])}"/>` : ''
  const flag = second && !first ? `<path d="M${at(xs[1])} ${end}q3 ${-way * 12} 11 ${-way * 18}"/>` : ''
  return stem.join('') + beam + flag
}

// Everything between the heads: stems, beams, flags and rests; `x` places a beat.
export const engrave = (notes, beats, x) =>
  beatsOf(notes, beats)
    .map(({ hands, feet, rest }, beat) => {
      const xs = [x(beat), x(beat + 0.5)]
      return stems(hands, xs, true) + stems(feet, xs, false) + (rest ? `<g class="staff-rest" transform="translate(${xs[0]},${TOP + 2 * GAP})">${REST[rest]}</g>` : '')
    })
    .join('')
