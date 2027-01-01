// The page: the menu of challenges, the stage they are played on, and the
// settings a grown-up maps the kit with. It owns nothing of the rules — those
// are the pure modules under game/ — and turns their events into pictures
// (render/stage.js) and voice (audio/voice.js).
import { ELEMENTS, element } from './kit/elements.js'
import { createNoteMap, learn, notesOf } from './kit/noteMap.js'
import { createMidiInput, bluetoothPairing } from './midi/input.js'
import { isCrosstalk } from './midi/crosstalk.js'
import { CHALLENGES } from './game/challenges.js'
import { LEVELS, MENU, isOpen } from './game/levels.js'
import { createStage } from './render/stage.js'
import { character, lineup, stars } from './render/cast.js'
import { ICONS } from './render/icons.js'
import { unlockAudio } from './audio/context.js'
import { createVoice } from './audio/voice.js'
import { playDrum } from './audio/drums.js'
import { playChime } from './audio/chime.js'
import { loadProgress, saveProgress, withStars, loadLearntNotes, saveLearntNotes } from './store/progress.js'
import { UI, NAMES, LINES, PRAISES, levelTitle } from './locale/fr.js'

// In free play, a character says its name again once it has been left alone
// this long; hit in a row, it only jumps.
const NAME_AGAIN_MS = 2500

const $ = (id) => document.getElementById(id)
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const pick = (list) => list[Math.floor(Math.random() * list.length)]
// A MIDI port names itself: its name is text, never markup.
const escapeHtml = (text) => text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

const voice = createVoice()
const stage = createStage($('stage'), { onTap: tap })

let progress = loadProgress()
let learnt = loadLearntNotes()
let noteMap = createNoteMap(learnt)
// What is being played: { level, challenge, state, locked, instruction }.
// `challenge` is the level's rules (game/challenges.js), absent in free play;
// `locked` while a cheer or a result is on, when hits are not judged.
let game = null
// `lastHit`: the last hit the kit sent that was not crosstalk.
const kit = { status: 'idle', names: [], lastNote: null, lastHit: null, learning: null }

const pairBluetooth = bluetoothPairing()
const midi = createMidiInput({
  onEvent: onMidi,
  onChange(names) {
    kit.names = names
    renderKit()
  },
})

// ---------- Voice and bubble ----------

// Says a line and shows it. Resolves like voice.say: true once said in full.
function speak(key) {
  $('say').textContent = LINES[key].text
  return voice.say(key)
}

// A line the game waits for, but never for long: with no sound at all (clip
// missing, audio refused) it still takes a beat, and a clip that never ends
// (audio suspended by the system, network stalled) does not hold the game.
const speakThrough = (key) => Promise.all([Promise.race([speak(key), pause(3000)]), pause(600)])

function instruct(key) {
  game.instruction = key
  return speak(key)
}

// ---------- Hits ----------

// A hit, wherever it came from: a pad, a finger on the glass, a key.
function hit(id) {
  if (!game) return
  if (!game.challenge) return freeHit(id)
  if (game.locked) return
  const { state, events } = game.challenge.hit(game.state, id)
  game.state = state
  // Kept at once: the child may leave before the last cheer is over.
  const done = events.find((event) => event.type === 'done')
  if (done) {
    progress = withStars(progress, game.level.id, done.stars)
    saveProgress(progress)
  }
  play(events)
}

// Without a kit there is no module to sound the hit: the page does.
function tap(id) {
  playDrum(id)
  hit(id)
}

function freeHit(id) {
  stage.react(id)
  const now = performance.now()
  if (id !== game.named || now - game.namedAt > NAME_AGAIN_MS) speak(`intro-${id}`)
  Object.assign(game, { named: id, namedAt: now })
}

function setLearnt(next) {
  learnt = next
  saveLearntNotes(learnt)
  noteMap = createNoteMap(learnt)
}

function onMidi(event, at) {
  if (event.type !== 'hit') return
  kit.lastNote = event.note
  if (kit.learning) {
    setLearnt(learn(learnt, event.note, kit.learning))
    kit.learning = null
    renderKit()
    return
  }
  renderKitStatus()
  const id = noteMap.get(event.note)
  if (!id) return
  const heard = { element: id, at }
  const echo = isCrosstalk(kit.lastHit, heard)
  if (!echo) {
    kit.lastHit = heard
    return hit(id)
  }
  // Free play shows every pad that moved, but only the one struck says its
  // name; a challenge judges only that one.
  if (game && !game.challenge) stage.react(id)
}

addEventListener('keydown', (event) => {
  if (event.repeat || event.ctrlKey || event.metaKey || event.altKey || $('settings').open) return
  const found = ELEMENTS.find((e) => e.key === event.key.toLowerCase())
  if (!found || !game) return
  event.preventDefault()
  tap(found.id)
})

// ---------- Playing a challenge ----------

// What each event of the rules looks and sounds like. A handler that returns
// a promise holds the events after it: a cheer is heard out before the next
// question is asked. The child can leave during any wait: a handler that goes on
// after one checks that its game is still the one being played.
const SHOW = {
  // meet
  present({ target, of }) {
    stage.setAwake(game.challenge.awake(game.state))
    stage.point(target)
    stage.setCount(target, 0, of)
    renderDots(target)
    instruct(`${game.level.says}-${target}`)
  },
  count({ element: id, count, of }) {
    stage.react(id)
    stage.setCount(id, count, of)
    playChime(count)
  },
  async met({ element: id }) {
    const current = game
    stage.cheer(id)
    await pause(650)
    if (game !== current) return
    await speakThrough(pick(PRAISES))
    if (game === current) stage.reset()
  },
  // find
  ask({ target }) {
    stage.point(null)
    renderDots()
    instruct(`${game.level.says}-${target}`)
  },
  async correct({ element: id }) {
    stage.react(id)
    stage.cheer(id)
    await speakThrough(pick(PRAISES))
  },
  hint: ({ target }) => stage.point(target),
  // both: the element hit names itself, then the instruction comes back
  wrong({ element: id, hinted }) {
    stage.react(id)
    const current = game
    speak(`intro-${id}`).then((said) => {
      if (said && game === current && !current.locked) speak(hinted ? 'hint' : current.instruction)
    })
  },
  asleep: ({ element: id }) => stage.refuse(id),
  async done({ stars: won }) {
    const current = game
    await pause(400)
    if (game === current) showResult(won)
  },
}

// Hits wait while events are shown: no answer is judged during a cheer.
async function play(events) {
  const current = game
  current.locked = true
  for (const event of events) {
    if (game !== current) return
    await SHOW[event.type](event)
  }
  // Over, the challenge stays locked under its result.
  current.locked = current.challenge.progress(current.state).target === null
}

function start(level) {
  firstGesture()
  $('menu').hidden = true
  $('play').hidden = false
  $('result').hidden = true
  stage.reset()
  const challenge = CHALLENGES[level.type]
  game = { level, challenge, state: null, locked: false, instruction: null }

  if (!challenge) {
    stage.setAwake(level.elements)
    renderDots()
    instruct('welcome')
    return
  }
  const created = challenge.create(level)
  game.state = created.state
  stage.setAwake(challenge.awake(game.state))
  play(created.events)
}

function showResult(won) {
  stage.reset()
  renderDots()
  $('result-stars').innerHTML = stars(won, 84)
  $('next').hidden = !nextLevel(game.level)
  $('result').hidden = false
  speak(`stars-${won}`)
}

const nextLevel = (level) => LEVELS[LEVELS.indexOf(level) + 1]

function showMenu() {
  voice.stop()
  game = null
  $('play').hidden = true
  $('menu').hidden = false
  renderMenu()
}

// Dots under the stage: one per thing the challenge asks, the current one lit
// — in the colour of `shown`, when the challenge says who it is about.
function renderDots(shown) {
  const { index, total } = game.challenge?.progress(game.state) ?? { index: 0, total: 0 }
  $('dots').innerHTML = Array.from({ length: total }, (_, i) => {
    const cls = i < index ? 'dot dot-done' : i === index ? 'dot dot-now' : 'dot'
    const color = i === index && shown ? ` style="background:${element(shown).color}"` : ''
    return `<span class="${cls}"${color}></span>`
  }).join('')
}

// ---------- The first tap ----------

// Sound and MIDI both wait for a gesture; the first card tapped is it.
let started = false
function firstGesture() {
  unlockAudio()
  if (started) return
  started = true
  // After this tap's own line has been asked for, so that it loads first.
  setTimeout(() => voice.preload(Object.keys(LINES)))
  connectKit()
  keepAwake()
}

async function connectKit() {
  kit.status = await midi.connect()
  renderKit()
}

// Minutes go by without the glass being touched: the hands are on the sticks.
async function keepAwake() {
  try {
    await navigator.wakeLock?.request('screen')
  } catch {
    /* refused (battery saver, hidden tab): the screen may dim, the game goes on */
  }
}
document.addEventListener('visibilitychange', () => {
  if (started && document.visibilityState === 'visible') keepAwake()
})

// ---------- Menu ----------

function renderMenu() {
  $('cards').innerHTML = MENU
    .map((level) => {
      const open = isOpen(level, progress.stars)
      const title = levelTitle(level)
      const best = level.type === 'free' ? '' : `<span class="card-stars">${stars(progress.stars[level.id] ?? 0, 26)}</span>`
      const badge = level.type === 'find' ? `<span class="card-badge">?</span>` : ''
      return (
        `<button class="card card-${level.type}" data-level="${level.id}" ${open ? '' : 'disabled'} aria-label="${title}${open ? '' : ` — ${UI.locked}`}">` +
        `<span class="card-cast">${lineup(level.elements)}${badge}</span>` +
        `<span class="card-title">${title}</span>` +
        (open ? best : `<span class="card-lock">${ICONS.lock}</span>`) +
        `</button>`
      )
    })
    .join('')
}

$('cards').addEventListener('click', (event) => {
  const card = event.target.closest('.card')
  if (!card || card.disabled) return
  start(MENU.find((level) => level.id === card.dataset.level))
})

// ---------- Settings: the kit ----------

function renderKit() {
  renderKitStatus()
  renderPads()
}

// The part a hit changes: what is plugged in, and the last note heard.
function renderKitStatus() {
  $('kit-dot').classList.toggle('kit-on', kit.names.length > 0)
  if (!$('settings').open) return
  const status =
    kit.names.length > 0
      ? `${UI.kit.connected} <strong>${escapeHtml(kit.names.join(', '))}</strong>`
      : kit.status === 'unsupported'
        ? UI.kit.unsupported
        : kit.status === 'refused'
          ? UI.kit.refused
          : pairBluetooth
            ? UI.kit.noneToPair
            : UI.kit.none
  const heard = kit.lastNote === null ? '' : noteMap.get(kit.lastNote)
  const last =
    kit.lastNote === null
      ? ''
      : `<p class="kit-last">${UI.kit.lastNote} <strong>${kit.lastNote}</strong> → ${heard ? `${element(heard).nick}, ${NAMES[heard]}` : UI.kit.unknownNote}</p>`
  $('kit-status').innerHTML = `<p>${status}</p>${last}`
}

function renderPads() {
  if (!$('settings').open) return
  $('pads').innerHTML = ELEMENTS.map((e) => {
    const waiting = kit.learning === e.id
    return (
      `<li class="pad${waiting ? ' pad-waiting' : ''}">` +
      `<svg viewBox="-30 -30 60 60" width="44" height="44" aria-hidden="true"><g class="char">${character(e.id, 0.42)}</g></svg>` +
      `<span class="pad-name"><strong>${e.nick}</strong> ${NAMES[e.id]}<small>${UI.kit.notes} ${notesOf(noteMap, e.id).join(', ') || '—'}</small></span>` +
      `<button class="pill" data-learn="${e.id}">${waiting ? UI.kit.waiting : UI.kit.learn}</button>` +
      `</li>`
    )
  }).join('')
}

$('pads').addEventListener('click', (event) => {
  const id = event.target.closest('[data-learn]')?.dataset.learn
  if (!id) return
  kit.learning = kit.learning === id ? null : id
  renderKit()
})
$('kit-search').addEventListener('click', connectKit)
// Where the app pairs the kit, there is nothing to search for: MIDI is never
// refused, and a kit turns up by itself, paired or plugged in.
if (pairBluetooth) {
  $('kit-search').hidden = true
  $('kit-bluetooth').hidden = false
  $('kit-pair').addEventListener('click', () => pairBluetooth())
}
$('kit-reset').addEventListener('click', () => {
  setLearnt({})
  renderKit()
})
$('open-settings').addEventListener('click', () => {
  firstGesture()
  $('settings').showModal()
  renderKit()
})
$('close-settings').addEventListener('click', () => $('settings').close())
$('settings').addEventListener('close', () => {
  kit.learning = null
})

// ---------- Buttons ----------

$('home').addEventListener('click', showMenu)
$('result-home').addEventListener('click', showMenu)
$('replay').addEventListener('click', () => game?.instruction && !game.locked && speak(game.instruction))
$('again').addEventListener('click', () => start(game.level))
$('next').addEventListener('click', () => start(nextLevel(game.level)))

for (const [id, name] of [
  ['home', 'home'],
  ['replay', 'speaker'],
  ['open-settings', 'gear'],
  ['close-settings', 'close'],
  ['again', 'again'],
  ['next', 'next'],
  ['result-home', 'home'],
]) {
  $(id).innerHTML = ICONS[name]
}
$('logo').innerHTML = `<svg viewBox="-50 -42 100 84" width="92" height="78" aria-hidden="true"><g class="char" transform="translate(-10,6)">${character('kick', 0.55)}</g><g class="char" transform="translate(30,-20)">${character('hihat', 0.5)}</g></svg>`

renderMenu()
renderKit()
