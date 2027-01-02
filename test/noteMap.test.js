import { describe, it, expect } from 'vitest'
import { createNoteMap, learn, notesOf, DEFAULT_NOTES, noteOf, remember } from '../public/js/kit/noteMap.js'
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
  const played = (...notes) => notes.reduce(remember, [])

  it('plays a pad back by its main zone until it is hit: the hi-hat open', () => {
    expect(noteOf(createNoteMap(), [], 'kick')).toBe(36)
    expect(noteOf(createNoteMap(), [], 'hihat')).toBe(46)
  })

  it('then plays the note the pad sent last', () => {
    const map = createNoteMap()
    expect(noteOf(map, played(42, 38), 'hihat')).toBe(42)
    expect(noteOf(map, played(42, 38, 46), 'hihat')).toBe(46)
    expect(noteOf(map, played(49, 55), 'crash')).toBe(55)
  })

  it('does not take the pedal for the pad', () => {
    expect(noteOf(createNoteMap(), played(46, 44), 'hihat')).toBe(46)
  })

  it('leaves a note to the element it was given to', () => {
    const map = createNoteMap({ 49: 'ride' })
    expect(noteOf(map, played(49), 'ride')).toBe(49)
    expect(noteOf(map, played(49), 'crash')).toBe(55)
  })
})
