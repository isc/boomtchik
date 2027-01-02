import { describe, it, expect } from 'vitest'
import { beatsOf, staffY, TOP, BOTTOM, GAP } from '../public/js/render/staff.js'
import { ELEMENT_IDS } from '../public/js/kit/elements.js'

const note = (beat, element) => ({ beat, element })

describe('the staff', () => {
  it('has a place for everyone, no two the same', () => {
    expect(new Set(ELEMENT_IDS.map(staffY)).size).toBe(ELEMENT_IDS.length)
  })

  it('writes the kick in the lowest space and the crash on the first line above', () => {
    expect(staffY('kick')).toBe(BOTTOM - GAP / 2)
    expect(staffY('crash')).toBe(TOP - GAP)
  })
})

describe('a bar written on it', () => {
  it('keeps the hands from the foot', () => {
    expect(beatsOf([note(0, 'kick'), note(0, 'snare'), note(0.5, 'snare')], 1)).toEqual([{ hands: [['snare'], ['snare']], feet: [['kick'], []], rest: null }])
  })

  it('rests where no one plays, for a beat or for its first half', () => {
    expect(beatsOf([note(0, 'kick'), note(2.5, 'snare')], 3).map((beat) => beat.rest)).toEqual([null, 'quarter', 'eighth'])
  })
})
