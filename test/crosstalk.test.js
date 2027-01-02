import { describe, it, expect } from 'vitest'
import { isCrosstalk, CROSSTALK_MS } from '../public/js/midi/crosstalk.js'

describe('isCrosstalk', () => {
  const snare = { element: 'snare', velocity: 100, at: 1000 }

  it('takes a neighbour reported right after a hit for its echo', () => {
    expect(isCrosstalk(snare, { element: 'tom1', velocity: 40, at: 1000 + CROSSTALK_MS - 1 })).toBe(true)
    expect(isCrosstalk(snare, { element: 'tom1', velocity: 100, at: 1010 })).toBe(true)
  })

  it('lets through the same pad again, a later hit, and the first hit of all', () => {
    expect(isCrosstalk(snare, { element: 'snare', velocity: 40, at: 1005 })).toBe(false)
    expect(isCrosstalk(snare, { element: 'tom1', velocity: 40, at: 1000 + CROSSTALK_MS })).toBe(false)
    expect(isCrosstalk(null, snare)).toBe(false)
  })

  it('lets through a hit louder than the pad it shook, reported first', () => {
    const shaken = { element: 'hihat', velocity: 6, at: 990 }
    expect(isCrosstalk(shaken, snare)).toBe(false)
  })

  it('lets through two elements asked for at once, and only those', () => {
    const kick = { element: 'kick', velocity: 100, at: 0 }
    expect(isCrosstalk(kick, { element: 'snare', velocity: 80, at: 10 }, ['snare', 'kick'])).toBe(false)
    expect(isCrosstalk(kick, { element: 'tom1', velocity: 80, at: 10 }, ['snare', 'kick'])).toBe(true)
  })
})
