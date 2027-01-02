// The band, drawn: each element of the kit is a character, a flat shape with
// a face. Everything here returns SVG markup centred on the origin, for the
// stage and the menu to place.
import { element } from '../kit/elements.js'

export const INK = '#33241A'
export const GOLD = '#FFC400'

export const n = (value) => +value.toFixed(1)

// A drum is a disc. A cymbal is a cross of rounded arms round a hub — two for
// a cross, four for the crash's star — as cymbals are crosses on a staff.
function shape(kind, r, attrs) {
  if (kind === 'round') return `<circle r="${n(r)}" ${attrs}/>`
  const width = r * 0.6
  const length = r * 2.15
  const arm = (angle) =>
    `<rect x="${n(-length / 2)}" y="${n(-width / 2)}" width="${n(length)}" height="${n(width)}" rx="${n(width / 2)}" transform="rotate(${angle})" ${attrs}/>`
  const hub = `<circle r="${n(r * 0.6)}" ${attrs}/>`
  return kind === 'cross' ? arm(45) + arm(-45) + hub : arm(0) + arm(45) + arm(90) + arm(135) + hub
}

// How far a shape reaches from its centre.
export const reach = (e) => (e.kind === 'round' ? e.r : e.r * 1.08)

// Both pairs of eyes and both mouths are drawn; the stylesheet shows the ones
// that fit the character's state (asleep, hit, being looked for).
export function face(r) {
  const ex = r * 0.34
  const ey = -r * 0.12
  const er = Math.max(3.4, r * 0.21)
  const stroke = `fill="none" stroke="${INK}" stroke-width="${n(Math.max(2, r * 0.07))}" stroke-linecap="round"`
  let open = ''
  let shut = ''
  for (const side of [-1, 1]) {
    const x = side * ex
    open += `<circle cx="${n(x)}" cy="${n(ey)}" r="${n(er)}" fill="#fff"/><circle cx="${n(x)}" cy="${n(ey)}" r="${n(er * 0.55)}" fill="${INK}"/>`
    shut += `<path d="M${n(x - er)} ${n(ey)}Q${n(x)} ${n(ey + er)} ${n(x + er)} ${n(ey)}" ${stroke}/>`
  }
  const my = r * 0.3
  const a = r * 0.26
  const smile = `<path d="M${n(-a)} ${n(my)}Q0 ${n(my + a * 0.9)} ${n(a)} ${n(my)}" ${stroke}/>`
  const wow =
    `<path d="M${n(-a)} ${n(my - 2)}Q0 ${n(my + a * 1.7)} ${n(a)} ${n(my - 2)}Z" fill="${INK}"/>` +
    `<path d="M${n(-a * 0.45)} ${n(my + a * 0.62)}Q0 ${n(my + a * 0.25)} ${n(a * 0.45)} ${n(my + a * 0.62)}Q0 ${n(my + a * 1.15)} ${n(-a * 0.45)} ${n(my + a * 0.62)}Z" fill="#FF8FA3"/>`
  return `<g class="eyes-open">${open}</g><g class="eyes-shut">${shut}</g><g class="mouth-smile">${smile}</g><g class="mouth-wow">${wow}</g>`
}

// A character at the size its element has on stage, times `scale`.
export function character(id, scale = 1) {
  const e = element(id)
  const r = e.r * scale
  const faceR = e.kind === 'round' ? r : r * 0.74
  const hoop = e.kind === 'round' ? `<circle r="${n(r * 0.8)}" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="${n(3 * scale)}"/>` : ''
  const cheek = (side) => `<circle cx="${n(side * faceR * 0.6)}" cy="${n(faceR * 0.2)}" r="${n(faceR * 0.13)}" fill="#fff" opacity=".3"/>`
  return (
    `<g transform="rotate(${e.tilt})">` +
    `<g transform="translate(${n(4 * scale)},${n(6 * scale)})">${shape(e.kind, r, `fill="${e.shade}"`)}</g>` +
    shape(e.kind, r, `fill="${e.color}"`) +
    hoop +
    cheek(-1) +
    cheek(1) +
    face(faceR) +
    `</g>`
  )
}

// Eight short rays round a point: a hit that landed, a character being shown.
export function rays(radius, color, width, length) {
  let lines = ''
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4 + 0.39
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)]
    lines += `<line x1="${n(radius * cos)}" y1="${n(radius * sin)}" x2="${n((radius + length) * cos)}" y2="${n((radius + length) * sin)}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`
  }
  return lines
}

function star(filled, size) {
  let d = ''
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 6.8 : 15
    const angle = -Math.PI / 2 + (i * Math.PI) / 5
    d += `${i ? 'L' : 'M'}${n(r * Math.cos(angle))} ${n(r * Math.sin(angle))}`
  }
  return `<svg class="star${filled ? ' star-on' : ''}" viewBox="-18 -18 36 36" width="${size}" height="${size}" aria-hidden="true"><path d="${d}Z" fill="${filled ? GOLD : '#fff'}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/></svg>`
}

// `count` stars out of three, the first ones gold.
export const stars = (count, size) => [1, 2, 3].map((i) => star(i <= count, size)).join('')

// One of the band alone, `size` pixels wide: a player's face.
export const portrait = (id, size) =>
  `<svg viewBox="-30 -30 60 60" width="${size}" height="${size}" aria-hidden="true"><g class="char">${character(id, 24 / reach(element(id)))}</g></svg>`

// A few of the band, small and all the same size, in rows of four at most:
// what a menu card shows.
export function lineup(ids) {
  const step = 46
  const perRow = ids.length > 4 ? Math.ceil(ids.length / 2) : ids.length
  const rows = Math.ceil(ids.length / perRow)
  const members = ids
    .map((id, i) => {
      const e = element(id)
      const x = step / 2 + (i % perRow) * step
      const y = step / 2 + Math.floor(i / perRow) * step
      return `<g class="char" transform="translate(${x},${y})">${character(id, (e.kind === 'round' ? 19 : 17) / e.r)}</g>`
    })
    .join('')
  const [width, height] = [perRow * step, rows * step]
  return `<svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" aria-hidden="true">${members}</svg>`
}
