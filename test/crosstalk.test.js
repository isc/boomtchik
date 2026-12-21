import { describe, it, expect } from 'vitest'
import { isCrosstalk, CROSSTALK_MS } from '../public/js/midi/crosstalk.js'

describe('isCrosstalk', () => {
  const snare = { element: 'snare', at: 1000 }

  it('takes a neighbour reported right after a hit for its echo', () => {
    expect(isCrosstalk(snare, { element: 'tom1', at: 1000 + CROSSTALK_MS - 1 })).toBe(true)
  })

  it('lets through the same pad again, a later hit, and the first hit of all', () => {
    expect(isCrosstalk(snare, { element: 'snare', at: 1005 })).toBe(false)
    expect(isCrosstalk(snare, { element: 'tom1', at: 1000 + CROSSTALK_MS })).toBe(false)
    expect(isCrosstalk(null, snare)).toBe(false)
  })
})
