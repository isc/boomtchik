import { describe, it, expect } from 'vitest'
import { readdirSync } from 'node:fs'
import { LINES, NAMES, PRAISES, levelTitle } from '../public/js/locale/fr.js'
import { ELEMENT_IDS } from '../public/js/kit/elements.js'
import { LEVELS, MENU } from '../public/js/game/levels.js'
import { HITS_EACH } from '../public/js/game/meet.js'
import { opensRight } from '../scripts/generate-voice.mjs'

const clips = readdirSync(new URL('../public/voice/fr/', import.meta.url))
  .filter((file) => file.endsWith('.mp3'))
  .map((file) => file.slice(0, -4))

describe('voice clips', () => {
  it('has one clip per line, and no clip without a line', () => {
    expect(clips.sort()).toEqual(Object.keys(LINES).sort())
  })

  it('has every line the game says', () => {
    for (const id of ELEMENT_IDS) {
      expect(NAMES[id]).toBeTruthy()
      expect(LINES[`intro-${id}`]).toBeTruthy()
    }
    for (const level of LEVELS) {
      const kinds = level.type === 'force' ? ['soft', 'loud'] : level.says ? [level.says] : []
      for (const kind of kinds) for (const id of level.elements) expect(LINES[`${kind}-${id}`], `${kind}-${id}`).toBeTruthy()
      for (const { says } of level.rounds ?? []) expect(LINES[says], says).toBeTruthy()
    }
    expect(PRAISES.length).toBeGreaterThan(1)
    for (const key of ['welcome', 'hint', 'listen', 'watch', 'again', 'your-turn', 'softer', 'louder', 'too-fast', 'too-slow', 'try-again', 'onward', 'on-faster', 'on-slower', 'back-faster', 'back-slower', 'go-on', 'count-in', 'read', 'stars-1', 'stars-2', 'stars-3']) expect(LINES[key]).toBeTruthy()
  })

  it('asks aloud for as many hits as a meeting counts', () => {
    expect(HITS_EACH).toBe(3)
    expect(LINES['meet-kick'].text).toContain('trois fois')
  })

  it('never says a single word, which the synthesiser garbles', () => {
    for (const [key, line] of Object.entries(LINES)) {
      if (PRAISES.includes(key)) continue // checked by ear: short, but they come out right
      expect((line.say ?? line.text).split(' ').length, key).toBeGreaterThan(2)
    }
  })

  it('names every challenge on its menu card', () => {
    for (const level of MENU) expect(levelTitle(level), level.id).toBeTruthy()
    expect(levelTitle(LEVELS[0])).toBe('La rencontre : Boom, Tak et Tchik')
    expect(levelTitle(LEVELS[4])).toBe('La rencontre : Pschitt et Ding')
  })
})

describe('opensRight', () => {
  it('accepts a take that starts on the line’s first word, whatever follows', () => {
    expect(opensRight('Tape sur Tom, le tom un !', 'Tape sur Tome, le tome 1.')).toBe(true)
    expect(opensRight('Génial !', 'génial')).toBe(true)
    expect(opensRight('Tape sur Tak !', 'Tap sur Tac.')).toBe(true)
  })

  it('refuses a take whose opening was swallowed', () => {
    expect(opensRight('Tape sur Tom, le tom un !', 'Step sur Tom, le tome 1.')).toBe(false)
    expect(opensRight('Tape sur la crash !', 'Zap sur la crèche.')).toBe(false)
  })
})
