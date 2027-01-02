// The page: the menu of challenges, the stage they are played on, and the
// settings a grown-up maps the kit with. It owns nothing of the rules — those
// are the pure modules under game/ — and turns their events into pictures
// (render/stage.js) and voice (audio/voice.js).
import { ELEMENTS, element } from './kit/elements.js'
import { createNoteMap, learn, noteOf, notesOf, remember, CLOSED_HIHAT } from './kit/noteMap.js'
import { createMidiInput, bluetoothPairing } from './midi/input.js'
import { isCrosstalk } from './midi/crosstalk.js'
import { CHALLENGES } from './game/challenges.js'
import { COUNT_IN, PULSE } from './game/beat.js'
import * as choice from './game/choice.js'
import { FREE_PLAY, LEVELS, MENU, WORLDS, isOpen, nextLevel } from './game/levels.js'
import { createStage } from './render/stage.js'
import { createTrack } from './render/track.js'
import { createBandstand } from './render/bandstand.js'
import { character, lineup, portrait, stars } from './render/cast.js'
import { ICONS } from './render/icons.js'
import { audioContext, canSound, outputDelay, unlockAudio } from './audio/context.js'
import { createBand } from './audio/band.js'
import { createVoice } from './audio/voice.js'
import { playDrum } from './audio/drums.js'
import { playChime } from './audio/chime.js'
import { loadPlayers, savePlayers, playing, withPlayer, withoutPlayer } from './store/players.js'
import { loadProgress, saveProgress, forgetProgress, withStars, loadLearntNotes, saveLearntNotes, loadStruckNotes, saveStruckNotes, loadDelay, saveDelay } from './store/progress.js'
import { createJournal } from './store/journal.js'
import { read, write, forget } from './store/storage.js'
import { createUpdater, LOOK_MS } from './update.js'
import { UI, NAMES, LINES, PRAISES, levelTitle } from './locale/fr.js'

// In free play, a character says its name again once it has been left alone
// this long; hit in a row, it only jumps.
const NAME_AGAIN_MS = 2500
// From one hit to the next, when the game plays a sequence to remember.
const DEMO_STEP_MS = 700
// Once the game has played what it asks, hits are judged after this long: enough
// for a module that would send the note back, and no more, as an eager child
// answers at once.
const ANSWER_AFTER_MS = 100
// How hard the pulse is played: under the child's own hits.
const PULSE_VELOCITY = 70
// A bar to read is looked at this long before the pulse counts in.
const READING_MS = 2500
// The instruments of a song are waited for this long: it can be played without.
const LOADING_MS = 12_000
// The last chord rings, and the crowd claps, before the stars are given.
const FINALE_MS = 3200
// The maker's own, which answers his home only: in the iOS app, which is no one
// else's yet, every session goes there. In a browser, nothing leaves the device.
const NOTEBOOK = 'https://shablagoo.online/carnet'
// How often the notebook is sent, besides the end of every challenge.
const NOTEBOOK_MS = 60_000
// What the page was doing when it gave way to a newer game: { after }, the
// challenge just finished, if any.
const RESUME_KEY = 'boomtchik:resume'

const $ = (id) => document.getElementById(id)
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const pick = (list) => list[Math.floor(Math.random() * list.length)]
// A MIDI port names itself: its name is text, never markup.
const escapeHtml = (text) => text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

const voice = createVoice()
const stage = createStage($('stage'), { onTap: tap })
const track = createTrack($('track'))
const band = createBand()
const bandstand = createBandstand($('band'))

let players = loadPlayers()
let progress = loadProgress(players.current)
let learnt = loadLearntNotes()
let noteMap = createNoteMap(learnt)
let struck = loadStruckNotes()
// What is being played: { level, challenge, state, locked, instruction, beatOne,
// next, round, said, quietSince }.
// `challenge` is the level's rules (game/challenges.js), absent in free play;
// `locked` while a cheer, a demonstration or a result is on, when hits are not
// judged; `instruction` is the function that gives the instruction again;
// `beatOne`, on the clock of performance.now(), when the bar of a round in time
// starts, and `next` when the one after it would; `round`, that round, as the rules gave it; `said`, the line of the
// last instruction given; `quietSince`, once the result is shown, the last hit.
let game = null
// `lastHeard`: the last hit as the kit sent it; `lastHit`: the last that was
// not crosstalk, as the element it is.
const kit = { status: 'idle', names: [], lastHeard: null, lastHit: null, learning: null, offset: null }

const pairBluetooth = bluetoothPairing()
const midi = createMidiInput({
  onEvent: onMidi,
  onChange(names) {
    if (String(names) !== String(kit.names)) noteLink('kit', { names })
    kit.names = names
    renderKit()
  },
})

const journal = createJournal({
  address: pairBluetooth ? NOTEBOOK : null,
  about: () => ({ player: playing(players), kit: kit.names, midi: kit.status, learnt, stars: progress.stars }),
})

// In the notebook: the kit or the sound that comes or goes during a challenge,
// for a silence not to be taken for a child who stopped. Not once it is over: a
// kit switched off for the night is no session.
const noteLink = (type, data) => game && !game.quietSince && journal.note(type, data)

// ---------- Voice and bubble ----------

const showText = (text) => ($('say').textContent = text)
const showLine = (key) => showText(LINES[key].text)

// Says a line and shows it. Resolves like voice.say: true once said in full.
function speak(key) {
  showLine(key)
  return voice.say(key)
}

// A line the game waits for, but never for long: with no sound at all (clip
// missing, audio refused) it still takes a beat, and a clip that never ends
// (audio suspended by the system, network stalled) does not hold the game.
const speakThrough = (key) => Promise.all([Promise.race([speak(key), pause(5000)]), pause(600)])

// What is explained once, until the page is opened again.
const explained = new Set()
const firstTime = (key) => !explained.has(key) && Boolean(explained.add(key))

// Gives an instruction, and keeps it to be given again.
function instruct(give) {
  game.instruction = give
  return give()
}
const instructAgain = () => hold(game.instruction)

// Nothing is judged while `show` runs: a promise it returns holds the hits —
// those of a stick that joins in, or of a module that would send back the
// notes it is given. Over, the challenge stays locked under its result.
async function hold(show) {
  const current = game
  current.locked = true
  await show()
  current.locked = current.challenge?.progress(current.state).target === null
}

// ---------- The game plays ----------

// Sounds an element: the module does, with the sound the pad has, or the page
// when there is none.
function sound(id, { note = noteOf(noteMap, struck, id), velocity } = {}) {
  if (!midi.play(note, velocity)) playDrum(id, velocity)
}

async function soundOut(id) {
  sound(id)
  await pause(ANSWER_AFTER_MS)
}

async function demonstrate(sequence) {
  const current = game
  for (const [i, id] of sequence.entries()) {
    sound(id)
    stage.react(id)
    stage.cheer(id)
    await pause(i < sequence.length - 1 ? DEMO_STEP_MS : ANSWER_AFTER_MS)
    if (game !== current) return
  }
  speak('your-turn')
}

// Without a kit, this device sounds the pulse too, as late as the band: nothing to
// make up for, nor to measure.
const kitSounds = () => kit.names.length > 0

// The pulse, always the same short sound.
function tick() {
  sound(PULSE, { note: CLOSED_HIHAT, velocity: PULSE_VELOCITY })
  stage.react(PULSE)
}

// Plays a round in time (game/beat.js): the bar if it is to be heard first, the
// count-in, then the child's own, the pulse going on throughout. Every moment is
// set from the same start, so that none drifts. In a tunnel, the pulse is
// neither heard nor seen. A round that `follows` starts where the last one ended,
// and the band goes on with it; one played along with the band has no other pulse.
function playRound(round) {
  const { tempo, beats, notes, heard, quiet, follows, by, players } = round
  const current = game
  const beatMs = 60000 / tempo
  const lead = follows ? 0 : COUNT_IN + (heard ? beats : 0)
  const now = performance.now()
  current.beatOne = follows ? current.next : now + 100 + lead * beatMs
  current.next = current.beatOne + beats * beatMs
  const at = (beat, run) => setTimeout(() => game === current && current.round === round && run(), current.beatOne + beat * beatMs - now)

  // Where the walker is on a beat: it walks the bar heard as it will the
  // child's, and goes back to count.
  const place = (beat) => (beat < -COUNT_IN ? beat + lead : Math.min(beat, beats - 1))
  const { beatOne } = current
  for (let beat = -lead; beat < beats; beat++) {
    at(beat, () => {
      // Out of a hidden page, every beat missed comes at once.
      if (performance.now() > beatOne + (beat + 0.5) * beatMs) return
      // A song asks for no other sound that would wake the system's.
      audioContext()
      if (by !== 'band' && (!quiet || beat < quiet[0] || beat >= quiet[1])) tick()
      bandstand.beat()
      track.hop(place(beat), place(beat + 1), beatMs)
    })
  }
  for (const note of heard ? notes : []) {
    at(note.beat - lead, () => {
      sound(note.element)
      stage.react(note.element)
      track.sounded(note)
    })
  }
  const { song, band: names } = current.level
  // As late as it comes, when that is what is being measured.
  if (by === 'band') band.play(song, { at: current.beatOne - lead * beatMs, names })
  else if (players && !follows) band.play(song, { at: current.beatOne, delay: kitSounds() ? (loadDelay() ?? outputDelay()) : 0, names: names.slice(0, players) })

  if (heard) showText(UI.listening)
  if (!follows) at(-COUNT_IN, () => showText(UI.counting))
  if (quiet) at(quiet[1], () => track.leaveTunnel())
  at(-0.5, () => {
    showLine('your-turn')
    track.open()
  })
  at(beats - 0.5, () => follow(current.challenge.end(current.state)))
}

// ---------- Hits ----------

// In the notebook: what was hit, whether it was judged, and how far from the
// start of the bar, in a round in time.
function noteHit(id, at = performance.now(), more = {}) {
  const ms = game?.beatOne ? { ms: Math.round(at - game.beatOne) } : {}
  journal.note('hit', { element: id, ...ms, locked: game?.locked, ...more })
}

// A hit, wherever it came from: a pad, a finger on the glass, a key.
function hit(id, velocity, at = performance.now()) {
  if (!game) return
  if (!game.challenge) return freeHit(id)
  if (game.quietSince) return hitUnderResult(id, at)
  if (game.locked) return
  follow(game.challenge.hit(game.state, id, velocity, at - game.beatOne))
}

function hitUnderResult(id, at) {
  const after = choice.hit(game.quietSince, id, at)
  game.quietSince = after.quietSince
  if (after.choice === 'again') start(game.level)
  if (after.choice === 'next' && canGoOn()) goOn()
}

// Takes in what the rules answered.
function follow({ state, events }) {
  game.state = state
  // Kept at once: the child may leave before the last cheer is over.
  const done = events.find((event) => event.type === 'done')
  if (done) {
    progress = withStars(progress, game.level.id, done.stars)
    saveProgress(players.current, progress)
  }
  return play(events)
}

// Without a kit there is no module to sound the hit: the page does.
function tap(id) {
  noteHit(id)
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

// Keeps the note a pad sends, for the game to sound it the same.
function setStruck(note, id) {
  if (noteOf(noteMap, struck, id) === note) return
  struck = remember(struck, note)
  saveStruckNotes(struck)
}

function onMidi(event, at) {
  if (event.type !== 'hit') return
  kit.lastHeard = event
  if (kit.learning) {
    setLearnt(learn(learnt, event.note, kit.learning))
    setStruck(event.note, kit.learning)
    kit.learning = null
    renderKit()
    return
  }
  renderKitStatus()
  const id = noteMap.get(event.note)
  if (!id) return noteHit(null, at, event)
  const heard = { element: id, velocity: event.velocity, at }
  const echo = isCrosstalk(kit.lastHit, heard, game?.challenge?.together?.(game.state, at - game.beatOne))
  noteHit(id, at, { note: event.note, velocity: event.velocity, ...(echo && { echo }) })
  if (!echo) {
    kit.lastHit = heard
    setStruck(event.note, id)
    return hit(id, event.velocity, at)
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

function celebrate(elements) {
  for (const id of elements) {
    stage.react(id)
    stage.cheer(id)
  }
}

// What each event of the rules looks and sounds like. A handler that returns
// a promise holds the events after it: a cheer is heard out before the next
// question is asked. The child can leave during any wait: a handler that goes on
// after one checks that its game is still the one being played.
const SHOW = {
  // meet, a place on the staff included; repeat counts the same way
  present({ target, of }) {
    if (game.level.staff) track.lone(target)
    stage.setAwake(game.challenge.awake(game.state))
    stage.point(target)
    stage.setCount(target, 0, of)
    renderDots(target)
    instruct(() => void speak(`${game.level.says}-${target}`))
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
  ask({ target, force }) {
    stage.point()
    renderDots()
    instruct(() => void speak(`${force ?? game.level.says}-${target}`))
  },
  async correct({ element: id, elements = [id] }) {
    track.reveal()
    celebrate(elements)
    await speakThrough(pick(PRAISES))
  },
  hint({ target }) {
    track.reveal()
    stage.point(target)
  },
  // read
  read({ target }) {
    stage.point()
    renderDots()
    track.lone(target, game.level)
    game.instruction = () => void speak('read')
    opening() ? speak('read') : showLine('read')
  },
  // ear
  async listen({ target }) {
    const current = game
    stage.point()
    renderDots()
    if (opening()) await speakThrough('listen')
    else showLine('listen')
    if (game === current) await instruct(() => soundOut(target))
  },
  // force
  force({ element: id, force }) {
    stage.react(id)
    speak(force === 'soft' ? 'softer' : 'louder')
  },
  // repeat
  async demo({ sequence, again }) {
    const current = game
    stage.reset()
    renderDots()
    if (again || opening()) await speakThrough(again ? 'again' : 'watch')
    if (game === current) await instruct(() => demonstrate(sequence))
  },
  async slip({ element: id }) {
    stage.refuse(id)
    await pause(400)
  },
  // beat.js
  async round(round) {
    const current = game
    if (!round.follows) stage.point(...round.elements)
    renderDots(round.elements[0])
    track.lay(round, PULSE, game.level)
    // Its timers stop with it, when it is started over.
    current.round = round
    if (round.follows) return playRound(round)
    band.stop()
    bandstand.show(round.by ? Number(round.by === 'band') : round.players)
    const loaded = current.level.song && Promise.race([band.load(current.level.song, current.level.band), pause(LOADING_MS)])
    current.instruction = () => {
      current.said = null
      return follow(current.challenge.restart(current.state))
    }
    // Said when there is something new to hit; otherwise the pulse is enough.
    const readThrough = pause(round.read && !round.heard ? READING_MS : 0)
    if (round.says !== current.said) await speakThrough(round.says)
    else if (!round.again) showLine(round.says)
    if (game === current && firstTime('count-in')) await speakThrough('count-in')
    await Promise.all([readThrough, loaded])
    current.said = round.says
    if (game !== current) return
    stage.point()
    playRound(round)
  },
  // song.js
  band({ players, joined }) {
    band.hear(game.level.band.slice(0, players))
    bandstand.show(players, joined)
  },
  async finale({ players }) {
    const current = game
    celebrate(current.challenge.awake(current.state))
    bandstand.cheer()
    await pause(FINALE_MS)
    if (game === current && players === current.level.band.length) await speakThrough('band-full')
  },
  // tune.js
  tuned: ({ delay }) => void (kitSounds() && saveDelay(delay)),
  struck(struck) {
    stage.react(struck.element)
    if (struck.timing === 'right' && !struck.hidden) stage.cheer(struck.element)
    track.mark(struck)
  },
  along: ({ element: id, before }) => void (before ? stage.refuse(id) : stage.react(id)),
  eager: () => speakThrough('count-in'),
  unsteady: ({ why }) => speakThrough({ fast: 'too-fast', slow: 'too-slow', missed: 'try-again' }[why]),
  onward: () => speakThrough('onward'),
  tempo({ faster, clean, elements }) {
    if (clean) celebrate(elements)
    return speakThrough(`${clean ? 'on' : 'back'}-${faster ? 'faster' : 'slower'}`)
  },
  // all: the element hit names itself, then the instruction comes back
  wrong({ element: id, hinted }) {
    stage.react(id)
    const current = game
    speak(`intro-${id}`).then((said) => {
      if (said && game === current && !current.locked) hinted ? speak('hint') : instructAgain()
    })
  },
  asleep: ({ element: id }) => stage.refuse(id),
  astray: ({ element: id }) => stage.refuse(id),
  async done({ stars: won, offset }) {
    const current = game
    if (offset !== undefined) kit.offset = offset
    await pause(400)
    if (game === current) showResult(won)
  },
}

// Hits wait while events are shown: no answer is judged during a cheer.
function play(events) {
  const current = game
  return hold(async () => {
    for (const event of events) {
      if (game !== current) return
      journal.note('show', event)
      if (event.type === 'done') journal.flush()
      await SHOW[event.type](event)
    }
  })
}

// Whether the challenge is on its first question, the one it explains itself at.
const opening = () => game.challenge.progress(game.state).index === 0

function start(level) {
  firstGesture()
  $('menu').hidden = true
  $('play').hidden = false
  $('result').hidden = true
  stage.reset()
  track.clear()
  band.stop()
  bandstand.set(level.band)
  const challenge = CHALLENGES[level.type]
  journal.note('start', { level: level.id })
  game = { level, challenge, state: null, locked: false, instruction: null, beatOne: null, next: null, round: null, said: null, quietSince: null }

  if (!challenge) {
    stage.setAwake(level.elements)
    renderDots()
    instruct(() => void speak('welcome'))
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
  renderNext()
  // Short of three stars, most would rather try again.
  $('again').classList.toggle('round-go', won < 3)
  $('next').classList.toggle('round-go', won === 3)
  $('result').hidden = false
  game.quietSince = performance.now()
  lookForUpdate()
  const current = game
  speak(`stars-${won}`).then((said) => {
    if (said && game === current && canGoOn() && firstTime('go-on')) speak('go-on')
  })
}

// After the last challenge, a newer game may well have another.
const canGoOn = () => Boolean(nextLevel(game.level.id, progress.stars)) || updater.ready
const renderNext = () => ($('next').hidden = !canGoOn())

function goOn() {
  if (updater.ready) return update({ after: game.level.id })
  start(nextLevel(game.level.id, progress.stars))
}

function showMenu() {
  voice.stop()
  band.stop()
  journal.note('leave')
  journal.flush()
  game = null
  $('play').hidden = true
  $('menu').hidden = false
  renderMenu()
  lookForUpdate()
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
  const context = unlockAudio()
  if (started) return
  started = true
  context?.addEventListener('statechange', () => {
    noteLink('sound', { state: context.state })
    if (context.state === 'running') band.resume()
  })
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
  if (document.visibilityState === 'hidden') journal.flush()
  else lookForUpdate()
})

// ---------- The notebook ----------

addEventListener('error', (event) => journal.note('error', { message: event.message, at: `${event.filename}:${event.lineno}` }))
addEventListener('unhandledrejection', (event) => journal.note('error', { message: String(event.reason) }))
setInterval(journal.flush, NOTEBOOK_MS)
journal.flush()

// ---------- A newer game ----------

const updater = createUpdater()

// Taken at once on a menu no one is busy with; under a result, on the way to the
// next challenge. Nothing is fetched during one: the pulse must not stumble.
async function lookForUpdate() {
  if (game && !game.quietSince) return
  if (!(await updater.look())) return
  if (!game) return document.querySelector('dialog[open]') || update({})
  renderNext()
}

function update(resume) {
  journal.flush()
  write(RESUME_KEY, resume, sessionStorage)
  location.reload()
}

setInterval(lookForUpdate, LOOK_MS)

// ---------- Menu ----------

// What sets two challenges with the same band apart, for who does not read.
const BADGES = { find: '?', ear: ICONS.speaker, repeat: ICONS.repeat, force: ICONS.force, march: ICONS.march, echo: ICONS.echo, duo: ICONS.duo, tunnel: ICONS.tunnel, ladder: ICONS.ladder, grid: ICONS.grid, place: ICONS.place, home: ICONS.place, read: ICONS.read, score: ICONS.score, rock: ICONS.rock, concert: ICONS.concert, tune: ICONS.tune, song: ICONS.song }

function card(level) {
  const open = isOpen(level, progress.stars)
  const title = levelTitle(level)
  const best = level.type === 'free' ? '' : `<span class="card-stars">${stars(progress.stars[level.id] ?? 0, 26)}</span>`
  const badge = BADGES[level.type] ? `<span class="card-badge">${BADGES[level.type]}</span>` : ''
  return (
    `<button class="card card-${level.type}" data-level="${level.id}" ${open ? '' : 'disabled'} aria-label="${title}${open ? '' : ` — ${UI.locked}`}">` +
    `<span class="card-cast">${lineup(level.elements)}${badge}</span>` +
    `<span class="card-title">${title}</span>` +
    (open ? best : `<span class="card-lock">${ICONS.lock}</span>`) +
    `</button>`
  )
}

function renderMenu() {
  $('cards').innerHTML =
    card(FREE_PLAY) + WORLDS.map((levels, i) => `<h2 class="world">${UI.worlds[i]}</h2>` + levels.map(card).join('')).join('')
  // Further down than the first screen, once a few are done.
  const upNext = LEVELS.find((level) => !progress.stars[level.id])
  if (upNext) $('cards').querySelector(`[data-level="${upNext.id}"]`).scrollIntoView({ block: 'nearest' })
}

$('cards').addEventListener('click', (event) => {
  const card = event.target.closest('.card')
  if (!card || card.disabled) return
  start(MENU.find((level) => level.id === card.dataset.level))
})

// ---------- Who plays ----------

// In the form: { id, face, sure }, `sure` once removing has been asked for.
let editing = null

const nameOf = (player) => escapeHtml(player.name || UI.players.first)

function setPlayers(next) {
  // What has been noted is the last player's.
  journal.flush()
  players = next
  savePlayers(players)
  progress = loadProgress(players.current)
  editing = null
  renderPlayers()
  renderMenu()
}

function renderPlayers() {
  const player = playing(players)
  $('who').innerHTML = `${portrait(player.face, 44)}<span>${escapeHtml(player.name || UI.players.nameless)}</span>`
  $('player-list').innerHTML = players.list
    .map(
      (each) =>
        `<li><button class="player${each.id === players.current ? ' player-on' : ''}" data-player="${each.id}">${portrait(each.face, 56)}${nameOf(each)}</button>` +
        `<button class="round round-small" data-edit="${each.id}" aria-label="${UI.players.edit} ${nameOf(each)}">${ICONS.edit}</button></li>`,
    )
    .join('')
  $('player-add').hidden = Boolean(editing)
  $('player-form').hidden = !editing
  if (!editing) return
  $('player-faces').innerHTML = ELEMENTS.map(
    (e) => `<button type="button" class="face" data-face="${e.id}" aria-pressed="${e.id === editing.face}" aria-label="${e.nick}">${portrait(e.id, 48)}</button>`,
  ).join('')
  $('player-remove').hidden = players.list.length < 2 || !players.list.some((each) => each.id === editing.id)
  $('player-remove').textContent = editing.sure ? UI.players.removeForGood : UI.players.remove
}

function edit(player) {
  editing = { id: player.id, face: player.face, sure: false }
  $('player-name').value = player.name
  renderPlayers()
}

function openPlayers() {
  editing = null
  renderPlayers()
  $('players').showModal()
}

$('who').addEventListener('click', openPlayers)
$('close-players').addEventListener('click', () => $('players').close())
$('player-list').addEventListener('click', (event) => {
  const edited = event.target.closest('[data-edit]')?.dataset.edit
  if (edited) return edit(players.list.find((each) => each.id === edited))
  const chosen = event.target.closest('[data-player]')?.dataset.player
  if (!chosen) return
  setPlayers({ ...players, current: chosen })
  $('players').close()
})
$('player-add').addEventListener('click', () => {
  // A face no one has yet, as long as there is one.
  const free = ELEMENTS.find((e) => !players.list.some((each) => each.face === e.id)) ?? ELEMENTS[0]
  edit({ id: Math.random().toString(36).slice(2, 10), name: '', face: free.id })
})
$('player-faces').addEventListener('click', (event) => {
  const face = event.target.closest('[data-face]')?.dataset.face
  if (!face) return
  editing.face = face
  renderPlayers()
})
$('player-form').addEventListener('submit', (event) => {
  event.preventDefault()
  const name = $('player-name').value
  if (!name.trim()) return
  setPlayers(withPlayer(players, { id: editing.id, name, face: editing.face }))
  $('players').close()
})
$('player-remove').addEventListener('click', () => {
  const { id, sure } = editing
  if (!sure) {
    editing.sure = true
    return renderPlayers()
  }
  setPlayers(withoutPlayer(players, id))
  forgetProgress(id)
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
  let last = ''
  if (kit.lastHeard) {
    const { note, velocity } = kit.lastHeard
    const id = noteMap.get(note)
    last = `<p class="kit-last">${UI.kit.lastNote} <strong>${note}</strong>, ${UI.kit.velocity} <strong>${velocity}</strong> → ${id ? `${element(id).nick}, ${NAMES[id]}` : UI.kit.unknownNote}</p>`
  }
  const offset = kit.offset === null ? '' : `<p class="kit-last">${UI.kit.offset} <strong>${Math.round(kit.offset)} ms</strong></p>`
  $('kit-status').innerHTML = `<p>${status}</p>${last}${offset}`
}

function renderPads() {
  if (!$('settings').open) return
  $('pads').innerHTML = ELEMENTS.map((e) => {
    const waiting = kit.learning === e.id
    return (
      `<li class="pad${waiting ? ' pad-waiting' : ''}">` +
      portrait(e.id, 44) +
      `<span class="pad-name"><strong>${e.nick}</strong> ${NAMES[e.id]}<small>${UI.kit.notes} ${notesOf(noteMap, e.id).join(', ') || '—'}</small></span>` +
      `<button class="round round-small" data-listen="${e.id}" aria-label="${UI.kit.listen} ${e.nick}">${ICONS.speaker}</button>` +
      `<button class="pill" data-learn="${e.id}">${waiting ? UI.kit.waiting : UI.kit.learn}</button>` +
      `</li>`
    )
  }).join('')
}

$('pads').addEventListener('click', (event) => {
  const heard = event.target.closest('[data-listen]')?.dataset.listen
  if (heard) return sound(heard)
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
  $('notebook').hidden = false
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
$('replay').addEventListener('click', () => game?.instruction && !game.locked && instructAgain())
$('again').addEventListener('click', () => start(game.level))
$('next').addEventListener('click', goOn)

for (const [id, name] of [
  ['home', 'home'],
  ['replay', 'speaker'],
  ['open-settings', 'gear'],
  ['close-settings', 'close'],
  ['close-players', 'close'],
  ['result-home', 'home'],
]) {
  $(id).innerHTML = ICONS[name]
}
$('again').innerHTML = portrait(choice.AGAIN, 60) + ICONS.again
$('next').innerHTML = portrait(choice.NEXT, 60) + ICONS.next
$('logo').innerHTML = `<svg viewBox="-50 -42 100 84" width="92" height="78" aria-hidden="true"><g class="char" transform="translate(-10,6)">${character('kick', 0.55)}</g><g class="char" transform="translate(30,-20)">${character('hihat', 0.5)}</g></svg>`

renderPlayers()
renderMenu()
renderKit()

const resume = read(RESUME_KEY, null, sessionStorage)
forget(RESUME_KEY, sessionStorage)
const upNext = resume?.after && nextLevel(resume.after, progress.stars)
// Several on one device: the stars should go to the right one.
if (!resume && players.list.length > 1) openPlayers()
if (upNext && (await canSound()) && !game) start(upNext)
