import { describe, it, expect } from 'vitest'
import { LEVELS, isOpen } from '../public/js/game/levels.js'
import { CHALLENGES } from '../public/js/game/challenges.js'
import { ELEMENT_IDS } from '../public/js/kit/elements.js'
import { withStars } from '../public/js/store/progress.js'

describe('levels', () => {
  it('only asks to find elements that have been met', () => {
    const met = new Set()
    for (const level of LEVELS) {
      if (level.type === 'meet') {
        expect(level.known.slice().sort()).toEqual([...met].sort())
        level.elements.forEach((e) => met.add(e))
      } else {
        level.elements.forEach((e) => expect(met.has(e)).toBe(true))
      }
    }
    expect([...met].sort()).toEqual([...ELEMENT_IDS].sort())
  })

  it('has rules of the common shape for every level', () => {
    for (const level of LEVELS) {
      const challenge = CHALLENGES[level.type]
      const { state, events } = challenge.create(level)
      expect(events).toHaveLength(1)
      expect(challenge.progress(state)).toMatchObject({ index: 0, target: events[0].target })
      expect(challenge.awake(state)).toContain(events[0].target)
      expect(challenge.hit(state, events[0].target).events.length).toBeGreaterThan(0)
    }
  })

  it('opens a level once the one before is finished', () => {
    expect(isOpen(LEVELS[0], {})).toBe(true)
    expect(isOpen(LEVELS[1], {})).toBe(false)
    expect(isOpen(LEVELS[1], { 'meet-1': 1 })).toBe(true)
  })
})

describe('progress', () => {
  it('keeps the best stars of a challenge', () => {
    let progress = withStars({ stars: {} }, 'find-1', 2)
    progress = withStars(progress, 'find-1', 1)
    expect(progress.stars['find-1']).toBe(2)
    expect(withStars(progress, 'find-1', 3).stars['find-1']).toBe(3)
  })
})
