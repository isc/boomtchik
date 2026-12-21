// A small synthesised kit, for playing without one: tapping the screen or the
// keyboard. Hits that come from a real kit are never sounded here — the module
// plays them itself, in the player's headphones.
import { audioContext } from './context.js'
import { hiss, thump } from './synth.js'

const SOUNDS = {
  kick: (c, t, v) => thump(c, t, { from: 150, to: 45, decay: 0.38, level: v }),
  snare: (c, t, v) => {
    hiss(c, t, { type: 'highpass', frequency: 1500, decay: 0.2, level: v * 0.7 })
    thump(c, t, { from: 220, to: 160, decay: 0.12, level: v * 0.5, type: 'triangle' })
  },
  tom1: (c, t, v) => thump(c, t, { from: 240, to: 150, decay: 0.3, level: v * 0.9 }),
  tom2: (c, t, v) => thump(c, t, { from: 185, to: 115, decay: 0.34, level: v * 0.9 }),
  floor: (c, t, v) => thump(c, t, { from: 130, to: 78, decay: 0.42, level: v }),
  hihat: (c, t, v) => hiss(c, t, { type: 'highpass', frequency: 7500, decay: 0.07, level: v * 0.5 }),
  crash: (c, t, v) => hiss(c, t, { type: 'highpass', frequency: 4200, decay: 1.3, level: v * 0.5 }),
  ride: (c, t, v) => {
    hiss(c, t, { type: 'bandpass', frequency: 6200, decay: 0.7, level: v * 0.35 })
    thump(c, t, { from: 540, to: 520, decay: 0.5, level: v * 0.12, type: 'triangle' })
  },
}

// `velocity` as MIDI gives it, 1 to 127.
export function playDrum(id, velocity = 100) {
  const context = audioContext()
  if (!context) return
  SOUNDS[id]?.(context, context.currentTime, 0.25 + 0.75 * (velocity / 127))
}
