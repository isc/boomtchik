// The count of hits that are right: one bell each, a step higher each time, so
// three in a row climb a chord and the last one sounds like an arrival.
import { audioContext } from './context.js'
import { thump } from './synth.js'

const STEPS = [1046.5, 1318.5, 1568, 2093] // C6, E6, G6, C7

export function playChime(count) {
  const context = audioContext()
  if (context) thump(context, context.currentTime, { from: STEPS[Math.min(count, STEPS.length) - 1], decay: 0.4, level: 0.22 })
}
