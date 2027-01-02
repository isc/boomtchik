import { describe, it, expect } from 'vitest'
import { createNoteMap, learn, notesOf, DEFAULT_NOTES, noteOf } from '../public/js/kit/noteMap.js'
import { ELEMENT_IDS } from '../public/js/kit/elements.js'

describe('note map', () => {
  it('gives every element at least one note, and no note to two elements', () => {
    expect(Object.keys(DEFAULT_NOTES).sort()).toEqual([...ELEMENT_IDS].sort())
    const all = Object.values(DEFAULT_NOTES).flat()
    expect(new Set(all).size).toBe(all.length)
  })

  it('maps every zone of a pad to its element', () => {
    const map = createNoteMap()
    expect(map.get(36)).toBe('kick')
    expect(map.get(38)).toBe('snare')
    expect(map.get(40)).toBe('snare')
    for (const note of [42, 46, 44, 22, 26]) expect(map.get(note)).toBe('hihat')
    expect(map.get(60)).toBeUndefined()
  })

  it('lets a learnt note win over a default', () => {
    const learnt = learn(learn({}, 60, 'ride'), 38, 'tom1')
    const map = createNoteMap(learnt)
    expect(map.get(60)).toBe('ride')
    expect(map.get(38)).toBe('tom1')
    expect(notesOf(map, 'snare')).toEqual([37, 40])
  })

  it('reads learnt notes back from storage, where keys are strings', () => {
    const map = createNoteMap(JSON.parse(JSON.stringify(learn({}, 61, 'crash'))))
    expect(map.get(61)).toBe('crash')
  })
})

describe('noteOf', () => {
  it('plays a pad back by its main zone, or by the note it was taught with', () => {
    expect(noteOf({}, 'kick')).toBe(36)
    expect(noteOf({ 60: 'kick' }, 'kick')).toBe(60)
  })

  it('leaves a default note to the element it was given to', () => {
    const learnt = { 49: 'ride', 51: 'crash' }
    expect(noteOf(learnt, 'ride')).toBe(49)
    expect(noteOf({ 49: 'ride' }, 'crash')).toBe(55)
  })
})
