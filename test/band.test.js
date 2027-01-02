import { describe, it, expect } from 'vitest'
import { readdirSync } from 'node:fs'
import { LEAD, musicStart } from '../public/js/audio/band.js'
import { LEVELS } from '../public/js/game/levels.js'
import { midiFile } from '../scripts/generate-songs.mjs'

describe('the band', () => {
  it('has a file for each instrument a level calls for', () => {
    for (const { id, song, band } of LEVELS.filter((level) => level.song)) {
      const files = readdirSync(new URL(`../public/songs/${song}/`, import.meta.url))
      for (const name of band) expect(files, id).toContain(`${name}.mp3`)
    }
  })

  it('finds the music by the click before it, however much silence comes first', () => {
    const samples = new Float32Array(1000)
    samples[30] = 0.05
    samples[137] = 0.8
    expect(musicStart(samples, 1000)).toBeCloseTo(0.137 + LEAD)
    expect(musicStart(new Float32Array(1000), 1000)).toBe(0)
  })
})

describe('midiFile', () => {
  it('writes the notes of a part in order, in ticks', () => {
    const file = midiFile({ tempo: 96, parts: [{ program: 36, notes: [[1, 0.5, 40, 100], [0, 1, 33, 100]] }] })
    expect(file.subarray(0, 4).toString()).toBe('MThd')
    // Off before on, when both fall on the same tick.
    expect([...file].join(' ')).toContain('0 144 33 100 131 96 128 33 0 0 144 40 100 129 112 128 40 0')
  })
})
