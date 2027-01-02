import { describe, it, expect } from 'vitest'
import { batchesOf, gamesOf, playersOf, sumUp } from '../scripts/digest.mjs'

const about = { player: { id: 'first', name: '' } }
const batch = (part, ...notes) => ({ session: 's', part, about, notes })
const asText = (...batches) => batches.map((each) => JSON.stringify(each)).join('\n') + '\n'

describe('the digest', () => {
  it('puts the parts in order and takes one sent twice once', () => {
    const text = asText(batch(1, [20, 'leave', {}]), batch(0, [10, 'start', { level: 'find-1' }]), batch(1, [20, 'leave', {}]))
    expect(batchesOf(text).map((each) => each.part)).toEqual([0, 1])
  })

  it('tells one game from the next, across parts', () => {
    const games = gamesOf([
      batch(0, [0, 'hit', { element: 'kick' }], [10, 'start', { level: 'find-1' }]),
      batch(1, [20, 'show', { type: 'done', stars: 2 }], [30, 'start', { level: 'meet-2' }], [40, 'leave', {}], [50, 'hit', {}]),
    ])
    expect(games.map(({ level, done, to }) => [level, done?.stars, to])).toEqual([
      ['find-1', 2, 20],
      ['meet-2', undefined, 40],
    ])
  })

  it('knows who is how far by the last that was heard of them', () => {
    const at = (stars) => [{ about: { player: { id: 'first' }, stars } }]
    const [{ left }] = playersOf([at({}), at({ 'meet-1': 3 })])
    expect(left[0]).toBe('find-1')
  })

  it('says what was hit for what, and what was not finished', () => {
    const [game] = gamesOf([
      batch(
        0,
        [0, 'start', { level: 'find-1' }],
        [1, 'show', { type: 'ask', target: 'snare' }],
        [2, 'hit', { element: 'kick', velocity: 90 }],
        [2, 'show', { type: 'wrong', element: 'kick' }],
        [3, 'error', { message: 'Oops', at: 'main.js:1' }],
      ),
    ])
    expect(sumUp(game)).toMatch(/LEFT BEFORE THE END[^]*snare → kick ×1[^]*90 to 90[^]*ERRORS: Oops/)
  })

  it('says when the kit or the sound went away', () => {
    const [game] = gamesOf([
      batch(0, [0, 'start', { level: 'find-1' }], [1000, 'kit', { names: ['TD-02'] }], [5000, 'sound', { state: 'interrupted' }], [6000, 'kit', { names: [] }]),
    ])
    expect(sumUp(game)).toMatch(/kit: TD-02 at 1 s, GONE at 6 s\n.*sound: interrupted at 5 s/)
  })
})
