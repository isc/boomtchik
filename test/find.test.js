import { describe, it, expect } from 'vitest'
import { create as createFind, hit as findHit, progress, drawTargets, HINT_AFTER, BOUNCE_MS } from '../public/js/game/find.js'
import { CROSSTALK_MS } from '../public/js/midi/crosstalk.js'

// A deterministic stand-in for Math.random.
function seeded(seed = 1) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

const TRIO = ['kick', 'snare', 'hihat']
const findTarget = (state) => progress(state).target

describe('drawTargets', () => {
  it('asks for every element before any comes back, never twice running', () => {
    for (let seed = 1; seed <= 50; seed++) {
      const targets = drawTargets(TRIO, 9, seeded(seed))
      expect(targets).toHaveLength(9)
      expect([...targets.slice(0, 3)].sort()).toEqual([...TRIO].sort())
      targets.forEach((t, i) => i && expect(t).not.toBe(targets[i - 1]))
    }
  })

  it('cuts the last bag short', () => {
    expect(drawTargets(TRIO, 4, seeded())).toHaveLength(4)
  })
})

describe('find', () => {
  const play = (state, element) => findHit(state, element)

  it('asks, takes the right element, and asks for the next', () => {
    const { state, events } = createFind({ elements: TRIO, questions: 3, random: seeded() })
    expect(events).toEqual([{ type: 'ask', target: state.targets[0] }])
    const next = play(state, state.targets[0])
    expect(next.events).toEqual([
      { type: 'correct', element: state.targets[0], firstTry: true },
      { type: 'ask', target: state.targets[1] },
    ])
    expect(findTarget(next.state)).toBe(state.targets[1])
  })

  it('names the wrong element, and points the target out after enough tries', () => {
    let { state } = createFind({ elements: TRIO, questions: 3, random: seeded() })
    const target = findTarget(state)
    const other = TRIO.find((e) => e !== target)
    let events
    for (let i = 1; i <= HINT_AFTER; i++) {
      ;({ state, events } = play(state, other))
      expect(events[0]).toEqual({ type: 'wrong', element: other, hinted: i === HINT_AFTER })
      expect(events.some((e) => e.type === 'hint')).toBe(i === HINT_AFTER)
    }
    ;({ state, events } = play(state, other))
    expect(events).toEqual([
      { type: 'wrong', element: other, hinted: true },
      { type: 'hint', target },
    ])
    ;({ state, events } = play(state, target))
    expect(events[0]).toEqual({ type: 'correct', element: target, firstTry: false })
  })

  it('does not take a stick that bounces for a second try, but does another element or a later hit', () => {
    const { state } = createFind({ elements: TRIO, questions: 3, random: seeded() })
    const [other, another] = TRIO.filter((e) => e !== findTarget(state))
    const missed = findHit(state, other, 90, 1000).state
    expect(findHit(missed, other, 40, 1000 + BOUNCE_MS - 1)).toEqual({ state: missed, events: [] })
    for (const [element, at] of [[another, 1010], [other, 1000 + BOUNCE_MS]]) {
      expect(findHit(missed, element, 90, at).events[0]).toEqual({ type: 'wrong', element, hinted: true })
    }
  })

  it('forgives a neighbour the right hit shook, reported just before it, and nothing else', () => {
    const { state } = createFind({ elements: TRIO, questions: 3, random: seeded() })
    const target = findTarget(state)
    const [other, another] = TRIO.filter((e) => e !== target)
    const firstTry = (from, velocity, at) => findHit(from, target, velocity, at).events[0].firstTry
    const shaken = findHit(state, other, 17, 1000).state
    expect(firstTry(shaken, 127, 1005)).toBe(true)
    expect(firstTry(shaken, 127, 1000 + CROSSTALK_MS)).toBe(false)
    expect(firstTry(shaken, 10, 1005)).toBe(false)
    expect(firstTry(findHit(shaken, another, 90, 2000).state, 127, 2005)).toBe(false)
  })

  it('lets an element that is not part of the challenge stay quiet, and counts the miss', () => {
    let { state, events } = createFind({ elements: TRIO, questions: 3, random: seeded() })
    const target = findTarget(state)
    ;({ state, events } = play(state, 'ride'))
    expect(events).toEqual([{ type: 'asleep', element: 'ride' }])
    ;({ state, events } = play(state, target))
    expect(events[0]).toEqual({ type: 'correct', element: target, firstTry: false })
  })

  it('ends with three stars when everything is found first try', () => {
    let { state } = createFind({ elements: TRIO, questions: 6, random: seeded(3) })
    let events
    while (findTarget(state)) ({ state, events } = play(state, findTarget(state)))
    expect(events.at(-1)).toEqual({ type: 'done', stars: 3, firstTries: 6, questions: 6 })
    expect(play(state, 'kick').events).toEqual([])
  })

  it('still ends with one star when nothing is found first try', () => {
    let { state } = createFind({ elements: TRIO, questions: 3, random: seeded(5) })
    let events
    while (findTarget(state)) {
      const target = findTarget(state)
      ;({ state } = play(state, TRIO.find((e) => e !== target)))
      ;({ state, events } = play(state, target))
    }
    expect(events.at(-1)).toMatchObject({ type: 'done', stars: 1, firstTries: 0 })
  })
})
