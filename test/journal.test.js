import { describe, it, expect } from 'vitest'
import { createJournal, GAP_MS, KEEP } from '../public/js/store/journal.js'

function setUp({ address = 'https://home.test/notes', taken = true } = {}) {
  const kept = new Map()
  const storage = { getItem: (key) => kept.get(key) ?? null, setItem: (key, value) => kept.set(key, value) }
  const world = { at: 1_000_000, taken, sent: [] }
  world.open = () =>
    createJournal({
      address,
      about: () => ({ kit: ['TD-02'] }),
      now: () => world.at,
      send: async (address, batch) => world.taken && world.sent.push({ address, ...batch }) > 0,
      storage,
    })
  return world
}

describe('the notebook', () => {
  it('notes and sends nothing without an address', async () => {
    const world = setUp({ address: null })
    const journal = world.open()
    journal.note('start')
    await journal.flush()
    expect(world.sent).toEqual([])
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
      { address: 'https://home.test/notes', part: 0, about: { kit: ['TD-02'] }, notes: [[1_000_000, 'start', { level: 'march-1' }]] },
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
})
