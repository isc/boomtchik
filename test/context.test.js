import { describe, it, expect, vi, afterEach } from 'vitest'
import { audioContext, unlockAudio } from '../public/js/audio/context.js'

afterEach(() => vi.unstubAllGlobals())

describe('the audio context', () => {
  it('is made on the first tap, and woken whenever the system has stopped it', () => {
    const resume = vi.fn(async () => {})
    vi.stubGlobal(
      'AudioContext',
      class {
        state = 'running'
        resume = resume
      },
    )
    expect(audioContext()).toBe(null)

    const context = unlockAudio()
    expect(audioContext()).toBe(context)
    expect(resume).not.toHaveBeenCalled()

    for (const state of ['suspended', 'interrupted']) {
      context.state = state
      audioContext()
    }
    expect(resume).toHaveBeenCalledTimes(2)
  })
})
