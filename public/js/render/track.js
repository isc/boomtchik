// The track, under the stage: the bar being played, a path for each element to
// hit with a stone for each of its notes, and the pulse's character hopping
// along from beat to beat. Each hit leaves its mark where it fell, so that early
// is seen to the left of its stone and late to its right.
import { element } from '../kit/elements.js'
import { character, n } from './cast.js'
import { isCalm } from './motion.js'

const WIDTH = 720
// The first path's line, and from one to the next.
const GROUND = 58
const ROW = 44
// Room kept at both ends, besides half a beat.
const MARGIN = 40
// How high above the first path the walker stands, and hops.
const STAND = 34
const HOP = 26

export function createTrack(root) {
  let svg, walker, tunnel, step, rows

  const x = (beat) => n(MARGIN + (beat + 0.5) * step)
  const y = (id) => GROUND + rows.indexOf(id) * ROW
  const walkerAt = (beat, up = 0) => `translate(${x(beat)}px, ${GROUND - STAND - up}px)`
  const draw = (layer, markup) => svg.querySelector(layer).insertAdjacentHTML('beforeend', markup)

  return {
    // An empty bar of `beats` for `elements`, a path each, and for `walkerId`
    // to walk; `quiet` is the stretch of it under a tunnel, if any.
    lay({ beats, elements, quiet }, walkerId) {
      rows = elements
      step = (WIDTH - 2 * MARGIN) / beats
      const height = GROUND + (rows.length - 1) * ROW + 26
      const paths = rows.map(
        (id) =>
          `<rect class="track-path" x="2" y="${y(id) - 20}" width="${WIDTH - 4}" height="40" rx="20"/>` +
          Array.from({ length: beats }, (_, beat) => `<circle class="track-beat" cx="${x(beat)}" cy="${y(id)}" r="4"/>`).join(''),
      )
      const arch = quiet && { left: x(quiet[0] - 0.5), right: x(quiet[1] - 0.5) }
      root.innerHTML =
        `<svg viewBox="0 0 ${WIDTH} ${height}" aria-hidden="true">` +
        `<g>${paths.join('')}</g><g class="track-stones"></g><g class="track-marks"></g>` +
        `<g class="track-walker char">${character(walkerId, 0.42)}</g>` +
        (arch ? `<path class="track-tunnel" d="M${arch.left} ${height - 2}V12Q${arch.left} -20 ${arch.left + 32} -20H${arch.right - 32}Q${arch.right} -20 ${arch.right} 12V${height - 2}Z"/>` : '') +
        `</svg>`
      root.hidden = false
      svg = root.firstChild
      walker = svg.querySelector('.track-walker')
      tunnel = svg.querySelector('.track-tunnel')
      walker.style.transform = walkerAt(0)
    },
    // A note to hit.
    stone({ beat, element: id }) {
      const r = n(Math.min(Number.isInteger(beat) ? 15 : 11, step * 0.34))
      draw('.track-stones', `<circle class="track-stone" data-note="${id}-${beat}" cx="${x(beat)}" cy="${y(id)}" r="${r}" stroke="${element(id).color}"/>`)
    },
    // The child's turn: the path lights up.
    open: () => svg.classList.add('track-open'),
    // Out of the tunnel: what was hit inside is seen.
    leaveTunnel: () => tunnel.classList.add('track-left'),
    // The walker is on beat `from`, and lands on `to` when the next one sounds.
    hop(from, to, ms) {
      walker.style.transform = walkerAt(to)
      if (isCalm()) return
      walker.animate(
        [
          { transform: walkerAt(from), easing: 'ease-out' },
          { transform: walkerAt((from + to) / 2, HOP), easing: 'ease-in' },
          { transform: walkerAt(to) },
        ],
        { duration: ms },
      )
    },
    // A hit at `beat`. In time, its stone turns to gold; early or late, an
    // arrow points from where it fell towards the stone.
    mark({ element: id, beat, note, timing }) {
      if (timing === 'right') return svg.querySelector(`[data-note="${id}-${note}"]`)?.classList.add('track-hit')
      const arrow = { early: 'M-3 -5 4 0-3 5', late: 'M3 -5-4 0 3 5' }[timing] ?? ''
      draw('.track-marks', `<g transform="translate(${x(beat)},${y(id)})"><circle r="9"/><path d="${arrow}"/></g>`)
    },
    clear: () => (root.hidden = true),
  }
}
