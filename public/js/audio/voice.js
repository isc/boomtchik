// The voice: one recorded clip per line (locale/fr.js), played through Web
// Audio. One clip at a time — a new line cuts the one being said, the way a
// person interrupts themselves when the child has already moved on.
import { audioContext } from './context.js'

export function createVoice(base = 'voice/fr/') {
  const buffers = new Map()
  let current = null

  function load(key) {
    if (!buffers.has(key)) {
      buffers.set(
        key,
        fetch(`${base}${key}.mp3`)
          .then((response) => (response.ok ? response.arrayBuffer() : Promise.reject(new Error(response.status))))
          .then((data) => audioContext().decodeAudioData(data))
          .catch(() => {
            // A clip that will not load is a line left unsaid, not a game stopped.
            buffers.delete(key)
            return null
          }),
      )
    }
    return buffers.get(key)
  }

  function stop() {
    const playing = current
    current = null
    if (!playing?.source) return
    playing.source.onended = null
    try {
      playing.source.stop()
    } catch {
      /* already over */
    }
    playing.finish(false)
  }

  // Resolves true once the line has been said to its end, false when it was
  // cut short or could not be played: `say(a).then((said) => said && say(b))`
  // chains two lines without the second trampling a newer one.
  async function say(key) {
    stop()
    const context = audioContext()
    if (!context) return false
    const turn = {}
    current = turn
    const buffer = await load(key)
    if (current !== turn || !buffer) return false
    return new Promise((finish) => {
      const source = context.createBufferSource()
      source.buffer = buffer
      source.connect(context.destination)
      Object.assign(turn, { source, finish })
      source.onended = () => {
        if (current === turn) current = null
        finish(true)
      }
      source.start()
    })
  }

  const preload = (keys) => audioContext() && keys.forEach(load)

  return { say, stop, preload }
}
