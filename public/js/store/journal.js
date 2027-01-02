// The practice notebook: what was asked, what was hit and when, sent to
// `address` so that the game can be set right from how it is really played.
// Without an address nothing is noted and nothing leaves the device.
//
// Notes are [time, type, data], time in milliseconds since 1970. They go in
// batches — `{ session, part, about, notes }` — kept on the device until the
// address has taken them: an evening without a network is not lost.
import { read, write } from './storage.js'

const UNSENT_KEY = 'boomtchik:unsent'
// Silent this long, what comes next is another session.
export const GAP_MS = 30 * 60 * 1000
// Kept on the device at most, in characters; the oldest goes first.
export const KEEP = 1_000_000

// Whether the batch is off our hands: taken, or refused for good.
async function post(address, batch) {
  const body = JSON.stringify(batch)
  try {
    // Plain text, so that the browser does not ask for permission first; kept
    // alive when the page closes, which browsers only do for small bodies.
    const response = await fetch(address, { method: 'POST', body, keepalive: body.length < 60_000 })
    return response.ok || response.status === 400 || response.status === 413
  } catch {
    return false
  }
}

// `address`: where to, null for nowhere. `about` tells what every batch says of who plays, and on what: player, stars, kit.
export function createJournal({ address, about, now = Date.now, send = post, storage }) {
  let unsent = read(UNSENT_KEY, [], storage)
  let session = null
  let part = 0
  let notes = []
  let last = -Infinity
  let sending = false

  function pack() {
    if (!notes.length) return
    unsent.push({ session, part: part++, about: about(), notes })
    notes = []
    while (unsent.length > 1 && JSON.stringify(unsent).length > KEEP) unsent.shift()
    write(UNSENT_KEY, unsent, storage)
  }

  function note(type, data = {}) {
    if (!address) return
    const at = now()
    if (at - last > GAP_MS) {
      pack()
      session = `${at.toString(36)}-${Math.random().toString(36).slice(2, 8)}`
      part = 0
    }
    last = at
    notes.push([at, type, data])
  }

  async function flush() {
    if (!address) return
    pack()
    if (sending) return
    sending = true
    while (unsent.length && (await send(address, unsent[0]))) {
      unsent.shift()
      write(UNSENT_KEY, unsent, storage)
    }
    sending = false
  }

  return { note, flush }
}
