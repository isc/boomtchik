import { describe, it, expect } from 'vitest'
import { parseMidi } from '../public/js/midi/parse.js'

describe('parseMidi', () => {
  it('reads a hit on any channel', () => {
    expect(parseMidi([0x99, 38, 101])).toEqual({ type: 'hit', note: 38, velocity: 101 })
    expect(parseMidi(Uint8Array.from([0x90, 36, 1]))).toEqual({ type: 'hit', note: 36, velocity: 1 })
  })

  it('drops note offs, in both their spellings', () => {
    expect(parseMidi([0x89, 38, 64])).toBeNull()
    expect(parseMidi([0x99, 38, 0])).toBeNull()
  })

  it('reads the hi-hat pedal and ignores other controllers', () => {
    expect(parseMidi([0xb9, 4, 90])).toEqual({ type: 'pedal', value: 90 })
    expect(parseMidi([0xb9, 7, 100])).toBeNull()
  })

  it('reads a cymbal choke and its release', () => {
    expect(parseMidi([0xa9, 49, 127])).toEqual({ type: 'choke', note: 49, held: true })
    expect(parseMidi([0xa9, 49, 0])).toEqual({ type: 'choke', note: 49, held: false })
  })

  it('ignores what is not a channel voice message it knows', () => {
    expect(parseMidi([0xf8])).toBeNull()
    expect(parseMidi([0xc9, 3])).toBeNull()
    expect(parseMidi(null)).toBeNull()
  })
})
