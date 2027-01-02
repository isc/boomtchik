import { describe, it, expect } from 'vitest'
import { LEVELS, isOpen, nextLevel } from '../public/js/game/levels.js'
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
      const { index, total, target } = challenge.progress(state)
      expect(index).toBe(0)
      expect(total).toBeGreaterThan(0)
      expect(events[0].target ?? (events[0].elements ?? events[0].sequence)[0]).toBe(target)
      expect(challenge.awake(state)).toContain(target)
      expect(challenge.hit(state, target, 100, 0).events.length, level.id).toBeGreaterThan(0)
    }
  })

  it('counts everyone once, the pulse too when it is to be played', () => {
    for (const { id, elements } of LEVELS) expect(new Set(elements).size, id).toBe(elements.length)
  })

  it('leaves the last half beat of a bar silent, where a round ends, and comes out of every tunnel', () => {
    for (const { rounds = [] } of LEVELS) {
      for (const { bars, quiet } of rounds) {
        const written = Object.values(bars)
        expect(new Set(written.map((bar) => bar.length)).size).toBe(1)
        expect(written.some((bar) => bar.startsWith('x'))).toBe(true)
        for (const bar of written) expect(bar).toMatch(/^[x.]*\.$/)
        if (quiet) expect(quiet[1] * 2).toBeLessThan(written[0].length)
      }
    }
  })

  it('opens a level once the one before is finished', () => {
    expect(isOpen(LEVELS[0], {})).toBe(true)
    expect(isOpen(LEVELS[1], {})).toBe(false)
    expect(isOpen(LEVELS[1], { 'meet-1': 1 })).toBe(true)
  })

  it('opens the band early, once what it takes is known', () => {
    const level = (id) => LEVELS.find((each) => each.id === id)
    expect(isOpen(level('tune-1'), {})).toBe(false)
    expect(isOpen(level('tune-1'), { 'ladder-3': 1 })).toBe(true)
    expect(isOpen(level('band-2'), { 'band-1': 3 })).toBe(false)
    expect(isOpen(level('band-2'), { 'band-1': 3, 'rock-3': 1 })).toBe(true)
    for (const { after = [] } of LEVELS) for (const id of after) expect(level(id), id).toBeTruthy()
  })

  it('goes on to the next level, or to the first one left while that is closed', () => {
    const done = Object.fromEntries(LEVELS.slice(0, LEVELS.findIndex(({ id }) => id === 'score-3')).map(({ id }) => [id, 3]))
    expect(nextLevel('meet-1', done).id).toBe('find-1')
    expect(nextLevel('band-1', { ...done, 'tune-1': 1, 'band-1': 2 }).id).toBe('score-3')
    expect(nextLevel(LEVELS.at(-1).id, Object.fromEntries(LEVELS.map(({ id }) => [id, 1])))).toBe(undefined)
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
