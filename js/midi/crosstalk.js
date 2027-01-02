// A pad struck hard shakes its neighbours, and a module can report one of
// them a few milliseconds later: within CROSSTALK_MS of a hit, a hit on
// another element is that echo and not an answer. An echo is never the louder of
// the two: a pad barely shaken can be reported before the one that was struck.
// Pure: `previous` and `hit` are `{ element, velocity, at }`, `at` in milliseconds
// on one clock. `together`: the elements that are asked for at once, whose hits are
// no echo of each other.
export const CROSSTALK_MS = 60

export const isCrosstalk = (previous, hit, together = []) =>
  previous !== null &&
  hit.element !== previous.element &&
  hit.velocity <= previous.velocity &&
  hit.at - previous.at < CROSSTALK_MS &&
  !(together.includes(hit.element) && together.includes(previous.element))
