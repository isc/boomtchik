import { describe, it, expect, vi, afterEach } from 'vitest'
import { createMidiInput } from '../public/js/midi/input.js'

// As a browser does: every access granted has input objects of its own, and
// each of them hears every message of the module.
function fakeMidi() {
  const inputs = []
  const requestMIDIAccess = vi.fn(async () => {
    const input = { name: 'TD-02', state: 'connected', onmidimessage: null }
    inputs.push(input)
    return { inputs: new Map([['1', input]]), onstatechange: null }
  })
  vi.stubGlobal('navigator', { requestMIDIAccess })
  const strike = (note) => inputs.forEach((input) => input.onmidimessage?.({ data: [0x99, note, 100], timeStamp: 0 }))
  return { requestMIDIAccess, strike }
}

afterEach(() => vi.unstubAllGlobals())

describe('createMidiInput', () => {
  it('hears a hit once when asked to connect again before access is granted', async () => {
    const { strike } = fakeMidi()
    const onEvent = vi.fn()
    const midi = createMidiInput({ onEvent, onChange() {} })
    expect(await Promise.all([midi.connect(), midi.connect()])).toEqual(['ok', 'ok'])
    strike(38)
    expect(onEvent).toHaveBeenCalledTimes(1)
  })

  it('asks again after a refusal', async () => {
    const { requestMIDIAccess } = fakeMidi()
    requestMIDIAccess.mockRejectedValueOnce(new Error('denied'))
    const midi = createMidiInput({ onEvent() {}, onChange() {} })
    expect(await midi.connect()).toBe('refused')
    expect(await midi.connect()).toBe('ok')
  })
})
