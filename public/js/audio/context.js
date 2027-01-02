// The one AudioContext of the page. A browser only lets it sound after a
// gesture, so it is made on the first tap (`unlockAudio`) and everything that
// plays goes through `audioContext()`, which is null until then.
//
// The system can stop it in the middle of a game, when the headphones go away for
// one: 'interrupted' in WebKit, 'suspended' elsewhere. So it is woken every time
// something is about to play, or the game would stay silent until its end.
let context = null

export function audioContext() {
  // Refused: nothing is heard this time, and the next sound asks again.
  if (context && context.state !== 'running') context.resume().catch(() => {})
  return context
}

export function unlockAudio() {
  const Ctor = globalThis.AudioContext ?? globalThis.webkitAudioContext
  if (!context && Ctor) context = new Ctor({ latencyHint: 'interactive' })
  return audioContext()
}

// How late the browser says its sounds come out, in milliseconds, when it does.
export const outputDelay = () => Math.round((context?.outputLatency || 0) * 1000)

// Whether sound comes out before the glass has been touched: the iOS app lets
// it, a browser most often does not, and may then never answer.
export async function canSound() {
  unlockAudio()
  const context = audioContext()
  await Promise.race([context?.resume().catch(() => {}), new Promise((resolve) => setTimeout(resolve, 500))])
  return context?.state === 'running'
}
