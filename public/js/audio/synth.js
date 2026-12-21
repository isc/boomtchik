// The two sounds everything synthesised here is made of.
let noise = null
function noiseBuffer(context) {
  if (!noise || noise.sampleRate !== context.sampleRate) {
    noise = context.createBuffer(1, context.sampleRate * 2, context.sampleRate)
    const data = noise.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  }
  return noise
}

// A burst of filtered noise fading over `decay` seconds.
export function hiss(context, t, { type, frequency, decay, level }) {
  const source = context.createBufferSource()
  source.buffer = noiseBuffer(context)
  const filter = context.createBiquadFilter()
  filter.type = type
  filter.frequency.value = frequency
  const gain = context.createGain()
  gain.gain.setValueAtTime(level, t)
  gain.gain.exponentialRampToValueAtTime(0.001, t + decay)
  source.connect(filter).connect(gain).connect(context.destination)
  source.start(t)
  source.stop(t + decay)
}

// A tone sliding from `from` to `to` Hz and fading over `decay` seconds: the
// body of a drum, or a bell when it does not slide.
export function thump(context, t, { from, to = from, decay, level, type = 'sine' }) {
  const osc = context.createOscillator()
  osc.type = type
  osc.frequency.setValueAtTime(from, t)
  osc.frequency.exponentialRampToValueAtTime(to, t + decay * 0.6)
  const gain = context.createGain()
  gain.gain.setValueAtTime(level, t)
  gain.gain.exponentialRampToValueAtTime(0.001, t + decay)
  osc.connect(gain).connect(context.destination)
  osc.start(t)
  osc.stop(t + decay)
}
