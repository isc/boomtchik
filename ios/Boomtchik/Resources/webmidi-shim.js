// Web MIDI API shim for the iOS native wrapper.
//
// Safari/iOS has no navigator.requestMIDIAccess. This script is injected by
// the WKWebView at document start and emulates just enough of the Web MIDI
// API for public/js/midi/input.js to work unchanged. MIDI collection happens
// on the native side (CoreMIDI); events flow through two globals the native
// code calls via evaluateJavaScript:
//
//   window.__boomtchikMIDI.setPorts([{ id, name, type }])    full port list
//   window.__boomtchikMIDI.receiveMIDI(id, bytes, playedAt)  see pageTime
//
// JS-to-native messages go through webkit.messageHandlers.midiBridge:
//   { type: 'ready' }                       ask native for the port list
//   { type: 'send', id, data: [bytes] }     send to a MIDI output
//   { type: 'pair' }                        open the system BLE MIDI sheet
;(function (global) {
  'use strict'

  // Only inside the wrapper, the one place this file is ever injected.
  const bridge = global.webkit && global.webkit.messageHandlers && global.webkit.messageHandlers.midiBridge
  if (!bridge) return
  const postToNative = (message) => bridge.postMessage(message)

  const inputs = new Map()
  const outputs = new Map()
  const access = { inputs, outputs, sysexEnabled: false, onstatechange: null }

  let resolveFirstPorts
  const firstPorts = new Promise((resolve) => {
    resolveFirstPorts = resolve
  })

  // The page judges a hit on the clock of performance.now(), which native
  // cannot read; native knows when CoreMIDI says the hit was played, on a
  // clock the page cannot read. Both can read the time of day: native sends
  // `playedAt` in its milliseconds, and how long ago that is now is how far
  // back the hit goes on the page's clock. A hit that reaches a busy page
  // late is still dated when it was played — and never after its arrival.
  function pageTime(playedAt) {
    return global.performance.now() - Math.max(0, Date.now() - playedAt)
  }

  function makePort(info) {
    const port = {
      id: String(info.id),
      name: info.name || 'MIDI device',
      manufacturer: info.manufacturer || '',
      type: info.type,
      state: 'connected',
      connection: 'open',
      onmidimessage: null,
      onstatechange: null,
      open: () => Promise.resolve(port),
      close: () => Promise.resolve(port),
    }
    if (info.type === 'output') {
      port.send = (data) => postToNative({ type: 'send', id: port.id, data: Array.from(data, (b) => b & 0xff) })
    }
    return port
  }

  function dispatchStateChange(port) {
    if (typeof access.onstatechange === 'function') access.onstatechange({ port })
  }

  // Native pushes the full current port list; diff it against known ports so
  // existing port objects keep their identity, and with it the handler the
  // page put on them.
  function setPorts(list) {
    const seen = new Set()
    for (const info of list) {
      const map = info.type === 'input' ? inputs : outputs
      const id = String(info.id)
      seen.add(info.type + ':' + id)
      const existing = map.get(id)
      if (existing) {
        existing.name = info.name || existing.name
        continue
      }
      const port = makePort(info)
      map.set(id, port)
      dispatchStateChange(port)
    }
    for (const [kind, map] of [
      ['input', inputs],
      ['output', outputs],
    ]) {
      for (const [id, port] of Array.from(map)) {
        if (seen.has(kind + ':' + id)) continue
        map.delete(id)
        port.state = 'disconnected'
        port.connection = 'closed'
        dispatchStateChange(port)
      }
    }
    resolveFirstPorts()
  }

  function receiveMIDI(id, bytes, playedAt) {
    const input = inputs.get(String(id))
    if (!input || typeof input.onmidimessage !== 'function') return
    input.onmidimessage({ data: Uint8Array.from(bytes), timeStamp: pageTime(playedAt) })
  }

  // Resolve once the native side has pushed its port list, so the page sees
  // the kit that is already plugged in. The timeout keeps the promise from
  // hanging if native never answers.
  global.navigator.requestMIDIAccess = () => {
    postToNative({ type: 'ready' })
    const timeout = new Promise((resolve) => setTimeout(resolve, 1500))
    return Promise.race([firstPorts, timeout]).then(() => access)
  }

  global.__boomtchikMIDI = {
    setPorts,
    receiveMIDI,
    // The system BLE MIDI sheet, which is the only way to pair here — iOS
    // pairs those per app, not in Settings. That this function exists is how
    // the page knows to offer it (bluetoothPairing in public/js/midi/input.js).
    pairBluetooth: () => postToNative({ type: 'pair' }),
  }

  postToNative({ type: 'ready' })
})(typeof window !== 'undefined' ? window : globalThis)
