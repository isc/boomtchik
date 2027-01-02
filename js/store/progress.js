// What a player has earned: the best number of stars per challenge. Kept on
// the device, in localStorage; nothing leaves it.
const KEY = 'boomtchik:progress'
const NOTES_KEY = 'boomtchik:notes'
const STRUCK_KEY = 'boomtchik:struck'

// Pure: the progress with `stars` recorded for `id`, never lowering a best.
export function withStars(progress, id, stars) {
  const best = Math.max(progress.stars?.[id] ?? 0, stars)
  return { ...progress, stars: { ...progress.stars, [id]: best } }
}

function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage refused (private browsing): the session still plays, unsaved */
  }
}

export const loadProgress = () => read(KEY, { stars: {} })
export const saveProgress = (progress) => write(KEY, progress)

// The pads learnt on this device: { [note]: elementId } (kit/noteMap.js).
export const loadLearntNotes = () => read(NOTES_KEY, {})
export const saveLearntNotes = (learnt) => write(NOTES_KEY, learnt)

// The notes the kit has sent, the latest first (kit/noteMap.js).
export const loadStruckNotes = () => read(STRUCK_KEY, [])
export const saveStruckNotes = (struck) => write(STRUCK_KEY, struck)
