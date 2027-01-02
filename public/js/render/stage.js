// The stage: the band laid out the way the kit looks from the stool, each
// character reacting to the hits on its pad. The page says what happens
// (`react`, `cheer`, `point`…); the stage only draws it, and reports the
// characters tapped on screen — playing without a kit.
import { ELEMENTS, element } from '../kit/elements.js'
import { character, rays, reach, GOLD } from './cast.js'
import { isCalm } from './motion.js'

// Dots in the band's colours, scattered round the floor: x, y, whose colour, radius.
const CONFETTI = [
  [42, 148, 'crash', 7],
  [742, 120, 'tom1', 6],
  [716, 420, 'ride', 8],
  [64, 430, 'tom2', 6],
  [538, 124, 'hihat', 5],
  [300, 440, 'floor', 5],
]

const SQUASH = [
  { transform: 'scale(1)' },
  { transform: 'scale(1.2, 0.82)', offset: 0.25 },
  { transform: 'scale(0.93, 1.09)', offset: 0.6 },
  { transform: 'scale(1)' },
]
const WOBBLE = [
  { transform: 'translateX(0)' },
  { transform: 'translateX(-5px)', offset: 0.25 },
  { transform: 'translateX(5px)', offset: 0.6 },
  { transform: 'translateX(0)' },
]

function member(e) {
  const top = reach(e)
  return (
    `<g class="char asleep" data-el="${e.id}" transform="translate(${e.x},${e.y})">` +
    `<g class="rays">${rays(top + 16, '#fff', 7, 12)}</g>` +
    `<g class="body">${character(e.id)}</g>` +
    `<text class="nick" y="${top + 26}">${e.nick}</text>` +
    `<g class="pips" transform="translate(0,${-(top + 40)})"></g>` +
    `</g>`
  )
}

export function createStage(root, { onTap }) {
  root.innerHTML =
    `<svg class="stage" viewBox="0 88 800 380" preserveAspectRatio="xMidYMid meet">` +
    `<ellipse class="floor" cx="400" cy="340" rx="372" ry="150"/>` +
    CONFETTI.map(([x, y, id, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${element(id).color}" opacity=".55"/>`).join('') +
    ELEMENTS.map(member).join('') +
    `</svg>`

  const chars = new Map(ELEMENTS.map((e) => [e.id, root.querySelector(`[data-el="${e.id}"]`)]))
  const animate = (node, frames, duration) => isCalm() || node.animate(frames, { duration, easing: 'ease-out' })

  // pointerdown rather than click: a drum answers as the stick lands.
  root.addEventListener('pointerdown', (event) => {
    const char = event.target.closest('.char')
    if (char) onTap(char.dataset.el)
  })

  // One class held by these characters and no other.
  function only(name, ...ids) {
    for (const [key, node] of chars) node.classList.toggle(name, ids.includes(key))
  }

  return {
    // Who is awake; the others sleep, greyed, their name hidden.
    setAwake(ids) {
      for (const [key, node] of chars) node.classList.toggle('asleep', !ids.includes(key))
    },
    // The character to hit, shown bouncing: the one introducing itself, or
    // the one looked for and not found; several, to hit in turn; or no one.
    point: (...ids) => only('shown', ...ids),
    // A hit landed on this character.
    react: (id) => animate(chars.get(id).querySelector('.body'), SQUASH, 300),
    // A hit landed on a character that has nothing to say yet.
    refuse: (id) => animate(chars.get(id).querySelector('.body'), WOBBLE, 280),
    // The right one, found.
    cheer(id) {
      const node = chars.get(id)
      const burst = document.createElementNS('http://www.w3.org/2000/svg', 'g')
      burst.setAttribute('class', 'burst')
      burst.innerHTML = rays(reach(element(id)) + 8, GOLD, 6, 16)
      node.append(burst)
      const done = () => burst.remove()
      if (isCalm()) setTimeout(done, 400)
      else
        burst.animate(
          [
            { transform: 'scale(0.7)', opacity: 1 },
            { transform: 'scale(1.35)', opacity: 0 },
          ],
          { duration: 480, easing: 'ease-out' },
        ).onfinish = done
    },
    // How many of its hits the character being met has had: `count` out of `of`.
    setCount(id, count, of) {
      only('counting', id)
      chars.get(id).querySelector('.pips').innerHTML = Array.from(
        { length: of },
        (_, i) => `<circle class="pip${i < count ? ' pip-on' : ''}" cx="${(i - (of - 1) / 2) * 18}" r="6"/>`,
      ).join('')
    },
    reset() {
      only('shown')
      only('counting')
    },
  }
}
