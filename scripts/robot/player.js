// The robot's hands, in the page: scripts/robot.mjs serves this module round the
// notebook (public/js/store/journal.js), which is told everything the game asks and everything it takes in. With a kit of its own it plays what is
// asked, in time with the pulse the game sends the module — like a child, it
// has nothing else to go by.
//
// Clumsy (`window.robot.clumsy`), it hits something else first, then plays in
// time with one hit in three, and late: what a beginner does must never leave
// them stuck.
import * as notebook from './journal.js?real'
import { COUNT_IN } from '../game/beat.js'
import { BEFORE } from '../audio/band.js'
import { ELEMENT_IDS } from '../kit/elements.js'
import { createNoteMap, noteOf, CLOSED_HIHAT } from '../kit/noteMap.js'

const STEP_MS = 180
const LATE_MS = 220
// How late it hears the band, as over Bluetooth: the soundcheck is to find it out.
const BAND_LATE_MS = 150

const { clumsy } = window.robot
const noteMap = createNoteMap()
const input = { name: 'Robot', state: 'connected', onmidimessage: null }
const output = { name: 'Robot', state: 'connected', send: heard }
navigator.requestMIDIAccess = async () => ({ inputs: new Map([['1', input]]), outputs: new Map([['1', output]]), onstatechange: null })

// What is left to hit, at the robot's own pace, as { element, velocity }.
let queue = []
// A round to play, until its first beat is heard.
let round = null
let taken = false

const other = (element) => ELEMENT_IDS.find((id) => id !== element)
const hits = (...elements) => elements.map((element) => ({ element }))

function strike({ element, velocity = 100 }) {
  input.onmidimessage({ data: Uint8Array.from([0x99, noteOf(noteMap, [], element), velocity]), timeStamp: performance.now() })
}

// For the result screen, which the notebook does not hear of.
window.robot.strike = strike

const find = ({ target }) => (clumsy ? hits(other(target), target) : hits(target))

const ASKED = {
  present: ({ target, of }) => (clumsy ? hits(other(target), ...Array(of).fill(target)) : hits(...Array(of).fill(target))),
  ask: ({ target, force }) => {
    const right = { element: target, velocity: force === 'soft' ? 40 : 110 }
    return clumsy ? [force ? { ...right, velocity: 70 } : { element: other(target) }, right] : [right]
  },
  read: find,
  listen: find,
  demo: ({ sequence, again }) => (clumsy && !again ? hits(sequence[1]) : hits(...sequence)),
}

function note(type, data) {
  if (type === 'hit') taken = data.locked === false
  if (type !== 'show') return
  if (data.type in ASKED) queue = ASKED[data.type](data)
  if (data.type === 'round') round = data
}

// Hit again until the game listens: it does not during a cheer.
setInterval(() => {
  if (!queue.length) return
  strike(queue[0])
  if (taken) queue.shift()
}, STEP_MS)

// The pulse: its first beat says when every other will fall.
function heard([status, played]) {
  if (round && status === 0x99 && played === CLOSED_HIHAT) playAlong(0)
}

// Or the band's first note, when it gives the pulse.
const { start } = AudioBufferSourceNode.prototype
AudioBufferSourceNode.prototype.start = function (...when) {
  if (round?.by === 'band' && when.length > 1) playAlong((when[0] + BEFORE - this.context.currentTime) * 1000 + BAND_LATE_MS)
  return start.apply(this, when)
}

// `wait`: until the first beat.
function playAlong(wait) {
  const { tempo, beats, notes, heard: listened, follows } = round
  round = null
  const beatMs = 60000 / tempo
  const first = wait + (follows ? 0 : (COUNT_IN + (listened ? beats : 0)) * beatMs)
  const late = clumsy ? LATE_MS : 0
  for (const each of notes.filter((_, i) => !clumsy || i % 3 === 0)) setTimeout(strike, first + each.beat * beatMs + late, each)
}

export function createJournal(options) {
  const journal = notebook.createJournal(options)
  return {
    ...journal,
    note(...noted) {
      journal.note(...noted)
      if (noted[0] === 'start') window.robot.level = noted[1].level
      note(...noted)
    },
  }
}
