// On to the next challenge from the stool, the sticks still in hand: the kick
// drum, hit under the result. A child pleased with their stars drums away, so
// it only counts after a silence. Pure: times in milliseconds on one clock,
// `quietSince` being the last hit, or when the result came up.
export const ONWARD = 'kick'
export const QUIET_MS = 1000

// Whether this hit goes on (`onward`), and since when it is quiet after it.
export const hit = (quietSince, element, at) => ({ onward: element === ONWARD && at - quietSince >= QUIET_MS, quietSince: at })
