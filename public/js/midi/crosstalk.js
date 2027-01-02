// A pad struck hard shakes its neighbours, and a module can report one of
// them a few milliseconds later: within CROSSTALK_MS of a hit, a hit on
// another element is that echo and not an answer. Pure: `previous` and `hit`
// are `{ element, at }`, `at` in milliseconds on one clock. `together`: the
// elements that are asked for at once, whose hits are no echo of each other.
export const CROSSTALK_MS = 60

export const isCrosstalk = (previous, hit, together = []) =>
  previous !== null &&
  hit.element !== previous.element &&
  hit.at - previous.at < CROSSTALK_MS &&
  !(together.includes(hit.element) && together.includes(previous.element))
