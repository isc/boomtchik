// What to do under a result, from the stool, the sticks still in hand: the kick
// goes on to the next challenge, the snare plays this one again — one star is
// often a reason to. A child pleased with their stars drums away, so a hit only
// counts after a silence. Pure: times in milliseconds on one clock, `quietSince`
// being the last hit, or when the result came up.
export const NEXT = 'kick'
export const AGAIN = 'snare'
export const QUIET_MS = 1000

// What this hit asks for, 'next', 'again' or null, and since when it is quiet after it.
export function hit(quietSince, element, at) {
  const asked = { [NEXT]: 'next', [AGAIN]: 'again' }[element] ?? null
  return { choice: at - quietSince >= QUIET_MS ? asked : null, quietSince: at }
}
