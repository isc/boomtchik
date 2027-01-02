// The one AudioContext of the page. A browser only lets it sound after a
// gesture, so it is made on the first tap (`unlockAudio`) and everything that
// plays goes through `audioContext()`, which is null until then.
let context = null

export const audioContext = () => context

export function unlockAudio() {
  const Ctor = globalThis.AudioContext ?? globalThis.webkitAudioContext
  if (!context && Ctor) context = new Ctor({ latencyHint: 'interactive' })
  if (context?.state === 'suspended') context.resume()
  return context
}

// Whether sound comes out before the glass has been touched: the iOS app lets
// it, a browser most often does not, and may then never answer.
export async function canSound() {
  unlockAudio()
  const context = audioContext()
  await Promise.race([context?.resume().catch(() => {}), new Promise((resolve) => setTimeout(resolve, 500))])
  return context?.state === 'running'
}
