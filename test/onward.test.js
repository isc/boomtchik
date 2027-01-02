import { describe, it, expect } from 'vitest'
import { hit, QUIET_MS } from '../public/js/game/onward.js'

describe('the kick under a result', () => {
  it('goes on to the next challenge after a silence', () => {
    expect(hit(5000, 'kick', 5000 + QUIET_MS).onward).toBe(true)
  })

  it('is part of the drumming before that, which any hit prolongs', () => {
    let quietSince = 5000
    for (const [element, at] of [['kick', 5300], ['snare', 5900], ['kick', 6400]]) {
      const after = hit(quietSince, element, at)
      expect(after.onward).toBe(false)
      quietSince = after.quietSince
    }
    expect(hit(quietSince, 'kick', 6400 + QUIET_MS).onward).toBe(true)
  })

  it('is the only one that does', () => {
    expect(hit(5000, 'snare', 9000).onward).toBe(false)
  })
})
