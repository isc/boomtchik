// What a player has earned: the best number of stars per challenge; and what the
// device knows of its kit.
import { read, write, forget } from './storage.js'

// The first player's stars date from before there were several.
const progressKey = (player) => (player === 'first' ? 'boomtchik:progress' : `boomtchik:progress:${player}`)
const NOTES_KEY = 'boomtchik:notes'
const STRUCK_KEY = 'boomtchik:struck'
const DELAY_KEY = 'boomtchik:delay'

// Pure: the progress with `stars` recorded for `id`, never lowering a best.
export function withStars(progress, id, stars) {
  const best = Math.max(progress.stars?.[id] ?? 0, stars)
  return { ...progress, stars: { ...progress.stars, [id]: best } }
}

// `player`: the id of whose progress it is (players.js).
export const loadProgress = (player) => read(progressKey(player), { stars: {} })
export const saveProgress = (player, progress) => write(progressKey(player), progress)
export const forgetProgress = (player) => forget(progressKey(player))

// The pads learnt on this device: { [note]: elementId } (kit/noteMap.js).
export const loadLearntNotes = () => read(NOTES_KEY, {})
export const saveLearntNotes = (learnt) => write(NOTES_KEY, learnt)

// The notes the kit has sent, the latest first (kit/noteMap.js).
export const loadStruckNotes = () => read(STRUCK_KEY, [])
export const saveStruckNotes = (struck) => write(STRUCK_KEY, struck)

// How late this device's own sounds come out, in milliseconds (game/tune.js);
// null until it has been measured.
export const loadDelay = () => read(DELAY_KEY, null)
export const saveDelay = (delay) => write(DELAY_KEY, delay)
