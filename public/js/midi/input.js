// The kit, over Web MIDI. Every input is listened to — there is rarely more
// than a drum module plugged in, and asking a young child to pick a port is
// not an option — and a module that arrives later is picked up as it does:
// Bluetooth ones always do.
//
// Events are those of parse.js, with the time the browser stamped the message
// with (the clock of performance.now()).
import { parseMidi } from './parse.js'

// Inside the iOS app (ios/), a Bluetooth kit is paired from a system sheet
// that only the app can open: the function that opens it, or null anywhere
// else — where pairing is the browser's or the system's business.
export const bluetoothPairing = () => globalThis.__boomtchikMIDI?.pairBluetooth ?? null

export function createMidiInput({ onEvent, onChange }) {
  let access = null
  // The request under way: a second one would bring inputs of its own, and
  // every hit would be heard twice.
  let asking = null

  // `kind`: 'inputs' or 'outputs'.
  const connected = (kind) => (access ? [...access[kind].values()].filter((port) => port.state !== 'disconnected') : [])
  const names = () => connected('inputs').map((input) => input.name || 'MIDI')

  function bind() {
    for (const input of access.inputs.values()) {
      input.onmidimessage = (message) => {
        const event = parseMidi(message.data)
        if (event) onEvent(event, message.timeStamp)
      }
    }
    onChange(names())
  }

  // 'ok', 'unsupported' (Safari, Firefox: no Web MIDI) or 'refused'.
  async function connect() {
    if (!navigator.requestMIDIAccess) return 'unsupported'
    if (!access) {
      try {
        asking ??= navigator.requestMIDIAccess()
        access = await asking
      } catch {
        return 'refused'
      } finally {
        asking = null
      }
      access.onstatechange = bind
    }
    bind()
    return 'ok'
  }

  // Has the module play one of its sounds, into the player's headphones: a
  // drum note, on the channel drums have, let go as a pad would. False when
  // there is no one to play it.
  function play(note, velocity = 100) {
    const outputs = connected('outputs')
    for (const output of outputs) {
      output.send([0x99, note, velocity])
      setTimeout(() => output.send([0x89, note, 64]), 100)
    }
    return outputs.length > 0
  }

  return { connect, play }
}
