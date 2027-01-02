// Whether the system asks for little motion: what moves for the pleasure of it
// then stays still.
const query = matchMedia('(prefers-reduced-motion: reduce)')

export const isCalm = () => query.matches

export const animate = (node, frames, duration) => isCalm() || node.animate(frames, { duration, easing: 'ease-out' })
