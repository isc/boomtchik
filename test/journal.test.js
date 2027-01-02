import { describe, it, expect } from 'vitest'
import { createJournal, cleanAddress, GAP_MS, KEEP } from '../public/js/store/journal.js'

function setUp({ linked = true, taken = true } = {}) {
  const kept = new Map(linked ? [['boomtchik:notebook', '"home.test/notes"']] : [])
  const storage = { getItem: (key) => kept.get(key) ?? null, setItem: (key, value) => kept.set(key, value) }
  const world = { at: 1_000_000, taken, sent: [], answers: true, storage }
  world.open = () =>
    createJournal({
      about: () => ({ kit: ['TD-02'] }),
      now: () => world.at,
      send: async (address, batch) => world.taken && world.sent.push({ address, ...batch }) > 0,
      check: async () => world.answers,
      storage,
    })
  return world
}

describe('the notebook', () => {
  it('notes and sends nothing until it is given an address', async () => {
    const world = setUp({ linked: false })
    const journal = world.open()
    journal.note('start')
    await journal.flush()
    expect(world.sent).toEqual([])
    expect(journal.isOn()).toBe(false)
  })

  it('sends what was noted, part after part of one session', async () => {
    const world = setUp()
    const journal = world.open()
    journal.note('start', { level: 'march-1' })
    await journal.flush()
    journal.note('leave')
    await journal.flush()
    await journal.flush()
    expect(world.sent).toMatchObject([
      { address: 'home.test/notes', part: 0, about: { kit: ['TD-02'] }, notes: [[1_000_000, 'start', { level: 'march-1' }]] },
      { part: 1, notes: [[1_000_000, 'leave', {}]] },
    ])
    expect(world.sent[0].session).toBe(world.sent[1].session)
  })

  it('opens another session after a long silence', async () => {
    const world = setUp()
    const journal = world.open()
    journal.note('start')
    world.at += GAP_MS + 1
    journal.note('start')
    await journal.flush()
    expect(world.sent.map((batch) => batch.part)).toEqual([0, 0])
    expect(world.sent[0].session).not.toBe(world.sent[1].session)
  })

  it('keeps what could not be sent for the next time the game is opened', async () => {
    const world = setUp({ taken: false })
    const journal = world.open()
    journal.note('start')
    await journal.flush()
    world.taken = true
    await world.open().flush()
    expect(world.sent).toHaveLength(1)
  })

  it('lets the oldest go rather than fill the device', async () => {
    const world = setUp({ taken: false })
    const journal = world.open()
    for (const name of ['first', 'second', 'third']) {
      journal.note(name, { filler: 'x'.repeat(KEEP * 0.4) })
      await journal.flush()
    }
    world.taken = true
    await journal.flush()
    expect(world.sent.map((batch) => batch.notes[0][1])).toEqual(['second', 'third'])
  })

  it('is turned on by an address that answers, and off by none', async () => {
    const world = setUp({ linked: false })
    const journal = world.open()
    world.answers = false
    expect(await journal.link('home.test/typo')).toBe(false)
    expect(journal.isOn()).toBe(false)
    world.answers = true
    expect(await journal.link(' Https://Home.test/Notes ')).toBe(true)
    expect(world.open().isOn()).toBe(true)
    await journal.link('')
    expect(world.open().isOn()).toBe(false)
  })

  it('takes an address the way it gets typed', () => {
    expect(cleanAddress(' https://Home.test/abc 23')).toBe('home.test/abc23')
  })
})
