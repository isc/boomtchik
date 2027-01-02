import { describe, it, expect } from 'vitest'
import { create, end, hit, progress, restart } from '../public/js/game/song.js'

const BEAT = 500 // 120 a minute
const phrase = { says: 'band-kick', tempo: 120, bars: { kick: 'x...x...' } }
const song = (phrases, band = ['bass', 'guitar', 'keys']) => ({ elements: ['hihat', 'kick'], window: 150, band, rounds: Array(phrases).fill(phrase) })

const RIGHT = [0, 2 * BEAT]
const play = (state, times = RIGHT) => times.reduce((now, at) => hit(now, 'kick', 100, at).state, state)
const phrases = (state, ...played) => played.reduce(({ state: now }, times) => end(play(now, times)), { state })
const types = (events) => events.map((event) => event.type)

describe('a song', () => {
  it('runs on from a phrase to the next, never played again', () => {
    const { state, events } = create(song(3))
    expect(events[0]).toMatchObject({ type: 'round', follows: false, again: false })
    const after = end(state) // not one hit
    expect(after.events.at(-1)).toMatchObject({ type: 'round', follows: true, again: false })
    expect(progress(after.state).index).toBe(1)
  })

  it('brings a player in after each phrase held, up to them all', () => {
    const { state } = create(song(5))
    expect(phrases(state, RIGHT).events[0]).toEqual({ type: 'band', players: 2, joined: true })
    expect(phrases(state, RIGHT, RIGHT).events[0]).toEqual({ type: 'band', players: 3, joined: true })
    expect(types(phrases(state, RIGHT, RIGHT, RIGHT).events)).toEqual(['round'])
  })

  it('sends one away when the drums are lost, but never the first', () => {
    const { state } = create(song(5))
    expect(types(phrases(state, []).events)).toEqual(['round'])
    expect(phrases(state, RIGHT, []).events[0]).toEqual({ type: 'band', players: 1, joined: false })
  })

  it('ends on who is still there, and its stars', () => {
    const { state } = create(song(2))
    const { state: over, events } = phrases(state, RIGHT, RIGHT)
    expect(types(events)).toEqual(['band', 'finale', 'done'])
    expect(events[1].players).toBe(3)
    expect(events[2]).toMatchObject({ stars: 3, offset: 0 })
    expect(progress(over).target).toBe(null)
    expect(end(over).events).toEqual([])
  })

  it('lets a drummer add what is not written', () => {
    const { state } = create(song(1))
    const { state: after, events } = hit(state, 'crash', 100, 0)
    expect(events).toEqual([{ type: 'along', element: 'crash', before: false }])
    expect(end(play(after)).events.at(-1).stars).toBe(3)
  })

  it('starts over from its first phrase, with one player', () => {
    const { state } = create(song(3))
    const again = restart(phrases(state, RIGHT).state)
    expect(again.events[0].follows).toBe(false)
    expect(again.state).toMatchObject({ index: 0, players: 1, score: 0 })
  })
})
