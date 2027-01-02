import { describe, it, expect } from 'vitest'
import { ALONE, playing, withPlayer, withoutPlayer } from '../public/js/store/players.js'

const two = withPlayer(ALONE, { id: 'b', name: ' Ana ', face: 'snare' })

describe('players', () => {
  it('starts with one, who has no name yet', () => {
    expect(playing(ALONE)).toMatchObject({ id: 'first', name: '' })
  })

  it('adds one, who plays at once', () => {
    expect(two.list.map((player) => player.id)).toEqual(['first', 'b'])
    expect(playing(two)).toEqual({ id: 'b', name: 'Ana', face: 'snare' })
  })

  it('changes a name and a face without adding anyone', () => {
    const renamed = withPlayer(two, { id: 'first', name: 'Léo', face: 'crash' })
    expect(renamed.list).toHaveLength(2)
    expect(playing(renamed)).toEqual({ id: 'first', name: 'Léo', face: 'crash' })
  })

  it('hands over to another when the one playing is removed, and keeps the last', () => {
    const one = withoutPlayer(two, 'b')
    expect(playing(one).id).toBe('first')
    expect(withoutPlayer(one, 'first')).toBe(one)
  })
})
