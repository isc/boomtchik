import { describe, it, expect } from 'vitest'
import { createUpdater, LOOK_MS } from '../public/js/update.js'

function setUp({ version = 'aaa', online = 'bbb' } = {}) {
  const world = { at: 0, online, asked: [], down: null }
  world.updater = createUpdater({
    version,
    now: () => world.at,
    files: () => ['index', 'main.js', 'main.js'],
    get: async (url) => {
      world.asked.push(url)
      if (url === world.down) throw new Error('no network')
      return `export const VERSION = '${world.online}'`
    },
  })
  world.lookLater = () => {
    world.at += LOOK_MS
    return world.updater.look()
  }
  return world
}

describe('the updater', () => {
  it('asks for every file anew, once each, before it is ready', async () => {
    const world = setUp()
    expect(await world.lookLater()).toBe(true)
    expect(world.asked.slice(1)).toEqual(['index', 'main.js'])
    expect(world.updater.ready).toBe(true)
  })

  it('has nothing to do while the same game is online', async () => {
    const world = setUp({ online: 'aaa' })
    expect(await world.lookLater()).toBe(false)
    expect(world.asked).toHaveLength(1)
  })

  it('looks once a minute at most, and not as the page opens', async () => {
    const world = setUp({ online: 'aaa' })
    await world.updater.look()
    expect(world.asked).toHaveLength(0)
    await world.lookLater()
    await world.updater.look()
    expect(world.asked).toHaveLength(1)
  })

  it('is not ready with some of the files only, and tries again', async () => {
    const world = setUp()
    world.down = 'main.js'
    expect(await world.lookLater()).toBe(false)
    world.down = null
    expect(await world.lookLater()).toBe(true)
  })

  it('leaves a checkout alone', async () => {
    const world = setUp({ version: 'dev' })
    expect(await world.lookLater()).toBe(false)
    expect(world.asked).toHaveLength(0)
  })
})
