// The track, under the stage: the bar being played, one stone per note to hit,
// and the pulse's character hopping along it from beat to beat. Each hit
// leaves its mark where it fell, so that early is seen to the left of its
// stone and late to its right.
import { character, n } from './cast.js'
import { isCalm } from './motion.js'

const WIDTH = 720
const GROUND = 58
// From the edge to the first beat, and from the last one to the other edge.
const MARGIN = 100
// How high above the path the walker stands, and hops.
const STAND = 34
const HOP = 26

export function createTrack(root) {
  let svg, walker, x

  const walkerAt = (beat, up = 0) => `translate(${x(beat)}px, ${GROUND - STAND - up}px)`
  const draw = (layer, markup) => svg.querySelector(layer).insertAdjacentHTML('beforeend', markup)

  return {
    // An empty bar of `beats`, for `walkerId` to walk. `color`: that of the stones.
    lay(beats, walkerId, color) {
      const step = (WIDTH - 2 * MARGIN) / (beats - 1)
      x = (beat) => n(MARGIN + beat * step)
      const ground = Array.from({ length: beats }, (_, beat) => `<circle class="track-beat" cx="${x(beat)}" cy="${GROUND}" r="4"/>`).join('')
      root.innerHTML =
        `<svg viewBox="0 0 ${WIDTH} 84" style="--stone:${color}" aria-hidden="true">` +
        `<rect class="track-path" x="2" y="${GROUND - 24}" width="${WIDTH - 4}" height="48" rx="24"/>` +
        `<g>${ground}</g><g class="track-stones"></g><g class="track-marks"></g>` +
        `<g class="track-walker char">${character(walkerId, 0.42)}</g></svg>`
      root.hidden = false
      svg = root.firstChild
      walker = svg.querySelector('.track-walker')
      walker.style.transform = walkerAt(0)
    },
    // A note to hit.
    stone: (beat) => draw('.track-stones', `<circle class="track-stone" data-beat="${beat}" cx="${x(beat)}" cy="${GROUND}" r="${Number.isInteger(beat) ? 15 : 11}"/>`),
    // The child's turn: the path lights up.
    open: () => svg.classList.add('track-open'),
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
    mark(beat, note, timing) {
      if (timing === 'right') return svg.querySelector(`[data-beat="${note}"]`)?.classList.add('track-hit')
      const arrow = { early: 'M-3 -5 4 0-3 5', late: 'M3 -5-4 0 3 5', extra: '' }[timing]
      draw('.track-marks', `<g transform="translate(${x(beat)},${GROUND})"><circle r="9"/><path d="${arrow}"/></g>`)
    },
    clear: () => (root.hidden = true),
  }
}
