// Who plays on this device: each player has a name, a member of the band for a
// face, and stars of their own (progress.js). The kit is the device's: pads
// learnt once are learnt for everyone.
//
// Pure, but for the last two: `players` is { list: [{ id, name, face }],
// current }, `current` the id of the one playing.
import { read, write } from './storage.js'

const KEY = 'boomtchik:players'

// The one there has always been, before there were several. Nameless until a
// grown-up gives a name.
const FIRST = { id: 'first', name: '', face: 'kick' }
export const ALONE = { list: [FIRST], current: FIRST.id }

export const playing = ({ list, current }) => list.find((player) => player.id === current)

// The player `id` with this name and face, a new one if there is none, at play.
export function withPlayer({ list }, { id, name, face }) {
  const player = { id, name: name.trim(), face }
  const known = list.some((other) => other.id === id)
  return { list: known ? list.map((other) => (other.id === id ? player : other)) : [...list, player], current: id }
}

// Never the last one: someone has to play.
export function withoutPlayer(players, id) {
  const list = players.list.filter((player) => player.id !== id)
  if (!list.length) return players
  return { list, current: players.current === id ? list[0].id : players.current }
}

export const loadPlayers = () => read(KEY, ALONE)
export const savePlayers = (players) => write(KEY, players)
