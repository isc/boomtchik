// The other players, in front of the drummer: Basile the bass, Gaspard the guitar,
// Clara the keys, and the crowd. They are of wood, slate and ivory, and shaped like
// what they play: the band's colours and the round and crossed shapes are the kit's
// own (kit/elements.js). Asleep until they join in, they nod along with the beat.
import { face, INK } from './cast.js'
import { animate } from './motion.js'

const WIDTH = 800
const HEIGHT = 130
const FLOOR = 122

const line = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`

// A guitar standing on its end: `body` its outline, `pegs` how many a side.
const guitar = (body, color, shade, pegs) =>
  `<rect x="-5" y="-112" width="10" height="62" rx="3" fill="${shade}" ${line}/>` +
  `<path d="M-9-118H9L7-100H-7Z" fill="${shade}" ${line}/>` +
  Array.from({ length: pegs }, (_, i) => `<path d="M-9 ${-114 + i * 6}h-5M9 ${-114 + i * 6}h5" ${line}/>`).join('') +
  `<path d="${body}" fill="${color}" ${line}/>` +
  `<g transform="translate(0,-28)">${face(25)}</g>`

const person = (x, r, color) =>
  `<g transform="translate(${x},0)"><path d="M${-r - 4} ${-r * 2.1}L${-r - 9} ${-r * 3.3}M${r + 4} ${-r * 2.1}L${r + 9} ${-r * 3.3}" stroke="${color}" stroke-width="8" stroke-linecap="round"/>` +
  `<path d="M${-r - 6} 0V${-r * 1.2}Q0 ${-r * 2} ${r + 6} ${-r * 1.2}V0Z" fill="${color}"/><circle cy="${-r * 2.1}" r="${r}" fill="${color}" ${line}/><g transform="translate(0,${-r * 2.1})">${face(r * 0.85)}</g></g>`

// Standing on the origin.
const PLAYERS = {
  bass: guitar('M0-56C-20-64-32-50-26-38C-22-32-26-28-31-22C-40-8-22 0 0 0S40-8 31-22C26-28 22-32 26-38C32-50 20-64 0-56Z', '#A8764B', '#6E4829', 2),
  guitar: guitar('M0-50L-24-64Q-34-60-27-42Q-23-33-32-22C-40-6-20 0 0 0S40-6 32-22Q23-33 27-42Q34-60 24-64Z', '#8593A0', '#45515C', 3),
  keys:
    `<path d="M-38-30 30 0M38-30-30 0" ${line} stroke-width="5"/>` +
    `<rect x="-62" y="-84" width="124" height="52" rx="10" fill="#FFFBF0" ${line}/><g transform="translate(0,-60)">${face(24)}</g>` +
    `<rect x="-62" y="-36" width="124" height="18" rx="4" fill="#fff" ${line}/>` +
    Array.from({ length: 9 }, (_, i) => `<rect x="${-54 + i * 12.5}" y="-36" width="7" height="10" fill="${INK}"/>`).join(''),
  crowd: person(-46, 15, '#C9A878') + person(46, 15, '#B08D62') + person(0, 18, '#DDBF93'),
}

const NOD = [{ transform: 'none' }, { transform: 'translateY(4px) scale(1.04,0.94)', offset: 0.25 }, { transform: 'none' }]
const JUMP = [
  { transform: 'translateY(0)' },
  { transform: 'translateY(-26px) rotate(-5deg)', offset: 0.3 },
  { transform: 'translateY(0) rotate(0)', offset: 0.6 },
  { transform: 'translateY(-12px) rotate(4deg)', offset: 0.8 },
  { transform: 'translateY(0)' },
]

export function createBandstand(root) {
  let players = []
  let awake = 0
  const move = (from, frames, duration) => players.slice(from, awake).forEach((node) => animate(node.querySelector('.body'), frames, duration))

  return {
    // The band of a level, all asleep; none for the others.
    set(names) {
      root.hidden = !names
      awake = 0
      players = []
      if (!names) return
      const spot = (i) => WIDTH / 2 + (i - (names.length - 1) / 2) * 180
      root.innerHTML =
        `<svg viewBox="0 0 ${WIDTH} ${HEIGHT}" aria-hidden="true"><path d="M30 ${FLOOR}H${WIDTH - 30}" stroke="#E3CFA2" stroke-width="8" stroke-linecap="round"/>` +
        names.map((name, i) => `<g class="char asleep" transform="translate(${spot(i)},${FLOOR - 2})"><g class="body">${PLAYERS[name]}</g></g>`).join('') +
        `</svg>`
      players = [...root.querySelectorAll('.char')]
    },
    // The first `count` of them play, the last one having just `joined`, or not.
    show(count = 0, joined = false) {
      awake = count
      players.forEach((node, i) => node.classList.toggle('asleep', i >= count))
      if (joined) move(count - 1, JUMP, 700)
    },
    beat: () => move(0, NOD, 300),
    cheer: () => move(0, JUMP, 900),
  }
}
