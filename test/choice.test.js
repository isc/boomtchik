import { describe, it, expect } from 'vitest'
import { hit, QUIET_MS } from '../public/js/game/choice.js'

describe('a hit under a result', () => {
  it('goes on with the kick and plays again with the snare, after a silence', () => {
    expect(hit(5000, 'kick', 5000 + QUIET_MS).choice).toBe('next')
    expect(hit(5000, 'snare', 5000 + QUIET_MS).choice).toBe('again')
  })

  it('is part of the drumming before that, which any hit prolongs', () => {
    let quietSince = 5000
    for (const [element, at] of [['kick', 5300], ['snare', 5900], ['tom1', 6400]]) {
      const after = hit(quietSince, element, at)
      expect(after.choice).toBe(null)
      quietSince = after.quietSince
    }
    expect(hit(quietSince, 'kick', 6400 + QUIET_MS).choice).toBe('next')
  })

  it('asks for nothing on another element', () => {
    expect(hit(5000, 'crash', 9000).choice).toBe(null)
  })
})
