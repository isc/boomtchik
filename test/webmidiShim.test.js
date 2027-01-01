import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { loadShim } from './support/loadShim.js'
import { createMidiInput, bluetoothPairing } from '../public/js/midi/input.js'

const SNARE = [0x99, 38, 100]

describe('webmidi-shim', () => {
  // What the page reads on its two clocks: performance.now() and Date.now().
  // They start apart, as they do in a page.
  let window, posted, pageClock, timeOfDay

  // A message native dates `playedAt` (time of day), reaching the page `late` ms after.
  function receive(playedAt, late = 0) {
    pageClock += playedAt + late - timeOfDay
    timeOfDay = playedAt + late
    window.__boomtchikMIDI.receiveMIDI(101, SNARE, playedAt)
  }

  const plugIn = () => window.__boomtchikMIDI.setPorts([{ id: 101, name: 'TD-02', type: 'input' }])

  beforeEach(() => {
    pageClock = 5000
    timeOfDay = 1_800_000_000_000
    ;({ window, posted } = loadShim('webmidi-shim.js', 'midiBridge', {
      performance: { now: () => pageClock },
      Date: { now: () => timeOfDay },
    }))
  })

  it('announces itself to the native side on load', () => {
    expect(posted).toEqual([{ type: 'ready' }])
  })

  it('resolves requestMIDIAccess with the ports pushed by native', async () => {
    const accessPromise = window.navigator.requestMIDIAccess()
    window.__boomtchikMIDI.setPorts([
      { id: 101, name: 'TD-02', type: 'input' },
      { id: 102, name: 'TD-02', type: 'output' },
    ])
    const access = await accessPromise

    const inputs = Array.from(access.inputs.values())
    expect(inputs).toHaveLength(1)
    expect(inputs[0]).toMatchObject({ id: '101', name: 'TD-02', type: 'input', state: 'connected' })
    expect(Array.from(access.outputs.values())).toHaveLength(1)
  })

  it('resolves requestMIDIAccess after a timeout when native never answers', async () => {
    vi.useFakeTimers()
    try {
      const accessPromise = window.navigator.requestMIDIAccess()
      await vi.advanceTimersByTimeAsync(1500)
      const access = await accessPromise
      expect(access.inputs.size).toBe(0)
    } finally {
      vi.useRealTimers()
    }
  })

  describe('a message', () => {
    let events

    beforeEach(async () => {
      plugIn()
      const access = await window.navigator.requestMIDIAccess()
      events = []
      access.inputs.get('101').onmidimessage = (event) => events.push(event)
    })

    it('reaches the handler of its input', () => {
      receive(timeOfDay)
      expect(events).toHaveLength(1)
      expect(Array.from(events[0].data)).toEqual(SNARE)
      expect(events[0].timeStamp).toBe(5000)
    })

    it('is dated when it was played, not when a busy page heard of it', () => {
      receive(timeOfDay + 100, 30)
      expect(pageClock).toBe(5130)
      expect(events[0].timeStamp).toBe(5100)
    })

    it('is never dated after its arrival, whatever the clocks say', () => {
      // Native's time of day a hair ahead of the page's, which counts in whole milliseconds.
      receive(timeOfDay + 100.4, -0.4)
      expect(events[0].timeStamp).toBe(pageClock)
    })
  })

  it('fires onstatechange with the same port object on disconnect and reconnect', async () => {
    plugIn()
    const access = await window.navigator.requestMIDIAccess()
    const input = Array.from(access.inputs.values())[0]

    const events = []
    access.onstatechange = (event) => events.push(event)

    window.__boomtchikMIDI.setPorts([])
    expect(events).toHaveLength(1)
    expect(events[0].port).toBe(input)
    expect(events[0].port.state).toBe('disconnected')
    expect(access.inputs.size).toBe(0)

    plugIn()
    expect(events).toHaveLength(2)
    expect(events[1].port.state).toBe('connected')
    expect(events[1].port.type).toBe('input')
  })

  it('does not fire onstatechange when the port list is unchanged', async () => {
    plugIn()
    const access = await window.navigator.requestMIDIAccess()

    const events = []
    access.onstatechange = (event) => events.push(event)
    plugIn()

    expect(events).toHaveLength(0)
    expect(access.inputs.size).toBe(1)
  })

  it('forwards output.send to the native side', async () => {
    window.__boomtchikMIDI.setPorts([{ id: 102, name: 'TD-02', type: 'output' }])
    const access = await window.navigator.requestMIDIAccess()
    const output = Array.from(access.outputs.values())[0]

    output.send([0xb0, 123, 0])
    expect(posted).toContainEqual({ type: 'send', id: '102', data: [176, 123, 0] })
  })

  // The game's own MIDI module on top of the shim, as in the app.
  describe('under public/js/midi/input.js', () => {
    beforeEach(() => {
      vi.stubGlobal('navigator', window.navigator)
      vi.stubGlobal('__boomtchikMIDI', window.__boomtchikMIDI)
    })
    afterEach(() => vi.unstubAllGlobals())

    it('hears a kit paired after the game has connected', async () => {
      const events = []
      const changes = []
      const midi = createMidiInput({
        onEvent: (event, at) => events.push({ ...event, at }),
        onChange: (names) => changes.push(names),
      })
      window.__boomtchikMIDI.setPorts([])
      expect(await midi.connect()).toBe('ok')
      expect(changes).toEqual([[]])

      plugIn()
      expect(changes.at(-1)).toEqual(['TD-02'])

      receive(timeOfDay + 100, 30)
      expect(events).toEqual([{ type: 'hit', note: 38, velocity: 100, at: 5100 }])

      window.__boomtchikMIDI.setPorts([])
      expect(changes.at(-1)).toEqual([])
    })

    it('offers the pairing sheet', () => {
      bluetoothPairing()()
      expect(posted).toContainEqual({ type: 'pair' })
    })
  })

  it('leaves a browser alone: no bridge, no Web MIDI of its own, no pairing to offer', () => {
    const { window: browser } = loadShim('webmidi-shim.js')
    expect(browser.navigator.requestMIDIAccess).toBe(undefined)
    expect(browser.__boomtchikMIDI).toBe(undefined)
    expect(bluetoothPairing()).toBe(null)
  })
})
