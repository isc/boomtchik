// Stars for a finished challenge, from the share of it that came out right.
// Finishing is always worth one: a challenge is never lost.
// Three stars leave room for one slip in six: a child's "clean", not a machine's.
const THREE_STARS = 0.8
const TWO_STARS = 0.6

export function starsFor(ratio) {
  if (ratio >= THREE_STARS) return 3
  if (ratio >= TWO_STARS) return 2
  return 1
}
