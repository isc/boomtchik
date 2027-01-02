// The track, under the stage: the bar being played, and the pulse's character
// hopping along from beat to beat. Written as a grid, a path for each element to
// hit with a stone for each of its notes, or on the staff (staff.js). Each hit
// leaves its mark where it fell, so that early is seen to the left of its note
// and late to its right. Or, without any pulse, a single note to read.
import { element } from '../kit/elements.js'
import { character, n } from './cast.js'
import { COUNT_IN } from '../game/beat.js'
import { animate, isCalm } from './motion.js'
import { TOP, BOTTOM, GAP, CLEF, barline, clef, engrave, head, lines, signature, staffY } from './staff.js'

const WIDTH = 720
// The first path's line, and from one to the next.
const GROUND = 58
const ROW = 44
// Room kept at both ends, besides half a beat.
const MARGIN = 40
// How high above the first path the walker stands, and hops.
const STAND = 34
const HOP = 26
// Before the bar, a step for each beat counted in: the walker comes from there,
// and its first step on the bar is when to play.
const STEP = 44
const COUNT_GAP = 8
const COUNT_WIDTH = COUNT_IN * STEP + COUNT_GAP
// On the staff, over the stems.
const STAFF_STAND = 36
const STAFF_HEIGHT = BOTTOM + 42
// Where the page that lights up under it starts.
const PAGE_TOP = STAFF_STAND + STAND - 12
// The grid is looked at, then everyone goes to their place on the staff.
const GLIDE = { delay: 1400, duration: 1500, easing: 'ease-in-out', fill: 'both' }

const pathY = (rows, id) => GROUND + rows.indexOf(id) * ROW

const paths = (rows, beats, x) =>
  rows
    .map(
      (id) =>
        `<rect class="track-path" x="2" y="${pathY(rows, id) - 20}" width="${WIDTH - 4}" height="40" rx="20"/>` +
        Array.from({ length: beats }, (_, beat) => `<circle class="track-beat" cx="${x(beat)}" cy="${pathY(rows, id)}" r="4"/>`).join(''),
    )
    .join('')

// A note, whichever way it is written, to be found again by `mark`.
const placed = ({ beat, element: id }, x, y, drawn) => `<g data-note="${id}-${beat}" transform="translate(${x(beat)},${y(id)})"><g>${drawn}</g></g>`

export function createTrack(root) {
  let svg, walker, tunnel, x, y, stand, drawNote

  const walkerAt = (at, up = 0) => `translate(${at}px, ${stand - up}px)`
  const draw = (layer, markup) => svg.querySelector(layer).insertAdjacentHTML('beforeend', markup)
  const noteAt = (id, beat) => svg.querySelector(`[data-note="${id}-${beat}"]`)

  function show(kind, viewBox, markup) {
    root.className = `track ${kind}`
    root.innerHTML = `<svg viewBox="${viewBox}" aria-hidden="true">${markup}</svg>`
    root.hidden = false
    svg = root.firstChild
    walker = svg.querySelector('.track-walker')
    tunnel = svg.querySelector('.track-tunnel')
  }

  const counting = (y) =>
    Array.from({ length: COUNT_IN }, (_, i) => `<g class="track-count" transform="translate(${x(i - COUNT_IN)},${y})"><circle r="18"/><text y="8">${i + 1}</text></g>`).join('')

  // Where a bar of four beats ends and the next one starts.
  const between = (beats) => Array.from({ length: Math.ceil(beats / 4) - 1 }, (_, i) => x(i * 4 + 3.5))
  const barlines = (beats) => [...between(beats), WIDTH - 2].map(barline).join('')
  // On the grid, for a long stretch to be counted at a glance.
  const fences = (beats, rows) => (beats > 8 ? between(beats).map((at) => `<path class="track-fence" d="M${at} ${GROUND - 20}V${pathY(rows, rows.at(-1)) + 20}"/>`).join('') : '')

  // From the grid, which fades, to the staff, which comes out under the notes.
  function glide(rows) {
    svg.querySelector('.track-grid').animate([{ opacity: 1 }, { opacity: 0 }], GLIDE)
    for (const layer of svg.querySelectorAll('.staff-lines, .staff-stems')) layer.animate([{ opacity: 0 }, { opacity: 1 }], GLIDE)
    for (const note of svg.querySelectorAll('[data-note]')) {
      const id = note.dataset.note.split('-')[0]
      note.firstChild.animate([{ transform: `translateY(${pathY(rows, id) - staffY(id)}px)` }, { transform: 'none' }], GLIDE)
    }
  }

  return {
    // A bar of `beats` for `elements`, and for `walkerId` to walk; `quiet` is the
    // stretch of it under a tunnel, if any. On a `staff` (or gliding to it from the
    // grid: 'glide'), in colour or in `black`, all its notes are there to be read.
    // On the grid too, unless the bar is to be `heard` first: each then comes
    // with its sound. A bar that `follows` another is not counted in.
    lay({ beats, elements, notes, heard, quiet, follows }, walkerId, { staff, black } = {}) {
      const left = staff ? CLEF : MARGIN
      const step = (WIDTH - MARGIN - left) / beats
      const height = staff ? STAFF_HEIGHT : GROUND + (elements.length - 1) * ROW + 26
      const glides = staff === 'glide' && !isCalm()
      x = (beat) => n(beat <= -1 ? (beat + 0.5) * STEP - COUNT_GAP : left + (beat + 0.5) * step)
      y = staff ? staffY : (id) => pathY(elements, id)
      stand = staff ? STAFF_STAND : GROUND - STAND
      const stone = ({ beat, element: id }) => `<circle class="track-stone" r="${n(Math.min(Number.isInteger(beat) ? 15 : 11, step * 0.34))}" stroke="${element(id).color}"/>`
      drawNote = (note) => placed(note, x, y, staff ? head(note.element) : stone(note))

      const grid = staff && !glides ? '' : `<g class="track-grid">${paths(elements, beats, x)}${fences(beats, elements)}</g>`
      const page = `<rect class="staff-page" x="2" y="${PAGE_TOP}" width="${WIDTH - 4}" height="${height - PAGE_TOP - 2}" rx="18"/>`
      const written = staff ? `${page}<g class="staff-lines">${lines(WIDTH)}${barlines(beats)}${clef}${signature}</g><g class="staff-stems">${engrave(notes, beats, x)}</g>` : ''
      const arch = quiet && { left: x(quiet[0] - 0.5), right: x(quiet[1] - 0.5) }
      show(
        staff ? `track-staff${black ? ' staff-black' : ''}` : '',
        `${-COUNT_WIDTH} 0 ${COUNT_WIDTH + WIDTH} ${height}`,
        (follows ? '' : counting(stand + STAND)) +
          grid +
          written +
          `<g class="track-stones">${staff || !heard ? notes.map(drawNote).join('') : ''}</g>` +
          `<g class="track-marks"></g>` +
          `<g class="track-walker char">${character(walkerId, 0.42)}</g>` +
          (arch ? `<path class="track-tunnel" d="M${arch.left} ${height - 2}V12Q${arch.left} -20 ${arch.left + 32} -20H${arch.right - 32}Q${arch.right} -20 ${arch.right} 12V${height - 2}Z"/>` : ''),
      )
      walker.style.transform = walkerAt(x(heard || follows ? 0 : -COUNT_IN))
      if (glides) glide(elements)
    },
    // A single note on a short staff; `black`, its colour does not say whose it is.
    lone(id, { black = false } = {}) {
      const width = 260
      show(
        `track-staff track-lone${black ? ' staff-black' : ''}`,
        `0 ${TOP - 3 * GAP} ${width} ${BOTTOM - TOP + 5 * GAP}`,
        `<g class="staff-lines">${lines(width)}${clef}</g>${placed({ beat: 0, element: id }, () => 150, staffY, head(id))}`,
      )
    },
    // Whose the single note is: its colour comes back.
    reveal: () => root.classList.contains('track-lone') && root.classList.remove('staff-black'),
    // A note of a bar being heard.
    sounded(note) {
      const written = noteAt(note.element, note.beat)
      if (!written) return draw('.track-stones', drawNote(note))
      animate(written.firstChild, [{ transform: 'scale(1.7)' }, { transform: 'none' }], 350)
    },
    // The child's turn: the bar lights up.
    open: () => svg.classList.add('track-open'),
    // Out of the tunnel: what was hit inside is seen.
    leaveTunnel: () => tunnel.classList.add('track-left'),
    // The walker is on beat `from`, and lands on `to` when the next one sounds.
    // Before the bar, the step it is on is counted.
    hop(from, to, ms) {
      if (from < 0) svg.querySelectorAll('.track-count')[COUNT_IN + from].classList.add('track-counted')
      const [start, end] = [x(from), x(to)]
      walker.style.transform = walkerAt(end)
      if (isCalm()) return
      walker.animate(
        [
          { transform: walkerAt(start), easing: 'ease-out' },
          { transform: walkerAt((start + end) / 2, HOP), easing: 'ease-in' },
          { transform: walkerAt(end) },
        ],
        { duration: ms },
      )
    },
    // A hit at `beat`. In time, its note turns to gold; early or late, an arrow
    // points from where it fell towards the note.
    mark({ element: id, beat, note, timing }) {
      if (timing === 'right') return noteAt(id, note)?.classList.add('track-hit')
      const arrow = { early: 'M-3 -5 4 0-3 5', late: 'M3 -5-4 0 3 5' }[timing] ?? ''
      draw('.track-marks', `<g transform="translate(${x(beat)},${y(id)})"><circle r="9"/><path d="${arrow}"/></g>`)
    },
    clear: () => (root.hidden = true),
  }
}
