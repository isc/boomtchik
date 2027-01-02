import { describe, it, expect } from 'vitest'
import { goesOn, QUIET_MS } from '../public/js/game/onward.js'

describe('the kick under a result', () => {
  it('goes on to the next challenge after a silence', () => {
    expect(goesOn('kick', 5000 + QUIET_MS, 5000)).toBe(true)
  })

  it('is part of the drumming before that, and no other element goes on', () => {
    expect(goesOn('kick', 5300, 5000)).toBe(false)
    expect(goesOn('snare', 9000, 5000)).toBe(false)
  })
})
