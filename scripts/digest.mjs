// Sums up what practice notebooks say (public/js/store/journal.js), for the
// grown-up, or the agent, who tunes the game: per player and session, each
// challenge as it was played, and who is how far.
//
//   npm run digest -- <folder>            # one <session>.jsonl per session, a batch per line
//   npm run digest -- <folder> --last 5   # how far everyone is, and the last five sessions
//   npm run digest -- <folder> --left     # who is how far, as JSON: { total, left: { <player>: [<challenge>…] } }
//   npm run digest -- <folder> <session>… # these sessions only, hit by hit when something went wrong
//
// Times are given in the time zone of TZ.
import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { LEVELS } from '../public/js/game/levels.js'

// The batches of a session, in order, each once: one is sent again when the
// answer to it got lost.
export function batchesOf(text) {
  const parts = new Map()
  for (const line of text.split('\n')) {
    if (!line.trim()) continue
    const batch = JSON.parse(line)
    parts.set(batch.part, batch)
  }
  return [...parts.values()].sort((a, b) => a.part - b.part)
}

// The games of a session: one from each `start` on, until the next or `leave`.
export function gamesOf(batches) {
  const games = []
  let game = null
  for (const { about, notes } of batches) {
    for (const [at, type, data] of notes) {
      if (type === 'start') games.push((game = { level: data.level, player: about.player, from: at, to: at, notes: [], done: null }))
      if (!game) continue
      game.to = at
      if (type === 'leave') game = null
      else {
        game.notes.push([at, type, data])
        if (type === 'show' && data.type === 'done') game.done = data
      }
    }
  }
  return games
}

// Who is how far, by the last that was heard of them: what each batch says it is
// `about`, with the challenges `left` to them. The sessions in order.
export function playersOf(sessions) {
  const players = new Map()
  for (const batches of sessions) for (const { about } of batches) players.set(about.player.id, about)
  return [...players.values()].map((about) => ({ ...about, left: LEVELS.filter((level) => !about.stars[level.id]).map((level) => level.id) }))
}

const count = (values) => {
  const counts = new Map()
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1)
  return [...counts].sort((a, b) => b[1] - a[1]).map(([value, times]) => `${value} ×${times}`)
}
const middle = (values) => [...values].sort((a, b) => a - b)[values.length >> 1]
const seconds = (ms) => `${Math.round(ms / 1000)} s`

// The events told below, or that say nothing more than the stars do. Any other is
// counted under its own name: a new kind of challenge is not passed over.
const TOLD = new Set(
  'ask listen read present wrong slip force hint asleep astray round struck unsteady onward done count met correct demo along eager tempo band finale tuned'.split(' '),
)

// One game in a few lines.
export function sumUp({ level, from, to, notes, done }) {
  const shown = notes.filter(([, type]) => type === 'show').map(([, , data]) => data)
  const hits = notes.filter(([, type]) => type === 'hit').map(([, , data]) => data)
  const of = (type) => shown.filter((event) => event.type === type)
  const over = done ? `${done.stars} star(s)` : level === 'free' ? 'free play' : 'LEFT BEFORE THE END'
  const lines = [`${level}: ${over}, ${seconds(to - from)}, ${hits.length} hits`]
  const tell = (label, values) => values.length && lines.push(`  ${label}: ${values.join(', ')}`)

  // What was asked when something else came, for the questions.
  let asked = null
  const mixed = []
  for (const event of shown) {
    if (event.target) asked = event.target
    if (event.type === 'wrong') mixed.push(`${asked} → ${event.element}`)
  }
  tell('asked → hit instead', count(mixed))
  tell('slips', count(of('slip').map((event) => event.element)))
  tell('not as asked', count(of('force').map((event) => event.force)))
  tell('hints', count(of('hint').map((event) => event.target)))
  tell('not part of it', count([...of('asleep'), ...of('astray')].map((event) => event.element)))
  tell('tempo', of('round').map((event) => `${event.tempo}${event.again ? ' (again)' : ''}`))
  tell('hits in rounds', count(of('struck').map((event) => event.timing)))
  const early = of('along').filter((event) => event.before).length
  tell('hit while being counted in, or listening', early ? [early] : [])
  tell('rounds played again', count(of('unsteady').map((event) => event.why)))
  tell('band', of('band').map((event) => event.players))
  tell('band heard late by', of('tuned').map((event) => `${event.delay} ms`))
  tell('rounds given up', of('onward').length ? [of('onward').length] : [])
  if (done?.offset != null) tell('usual offset', [`${Math.round(done.offset)} ms`])

  tell('other events', count(shown.filter((event) => !TOLD.has(event.type)).map((event) => event.type)))

  const velocities = hits.filter((hit) => hit.velocity && !hit.echo).map((hit) => hit.velocity)
  if (velocities.length) tell('velocity', [`${Math.min(...velocities)} to ${Math.max(...velocities)}`, `middle ${middle(velocities)}`])
  tell('taken for crosstalk', count(hits.filter((hit) => hit.echo).map((hit) => hit.element)))
  tell('notes of no element', count(hits.filter((hit) => !hit.element).map((hit) => hit.note)))
  tell('hit while the game was not listening', hits.some((hit) => hit.locked) ? [hits.filter((hit) => hit.locked).length] : [])
  const became = (type, say) => notes.filter(([, each]) => each === type).map(([at, , data]) => `${say(data)} at ${seconds(at - from)}`)
  tell('kit', became('kit', ({ names }) => names.join(' + ') || 'GONE'))
  tell('sound', became('sound', ({ state }) => state))
  tell('ERRORS', notes.filter(([, type]) => type === 'error').map(([, , data]) => `${data.message} (${data.at ?? 'promise'})`))
  return lines.join('\n')
}

// Every note of a game, one a line, in seconds from its start.
const detail = ({ from, notes }) =>
  notes.map(([at, type, data]) => `    ${((at - from) / 1000).toFixed(2)} ${type} ${JSON.stringify(data)}`).join('\n')

const troubled = ({ level, done, notes }) => notes.some(([, type]) => type === 'error') || (level !== 'free' && (!done || done.stars < 3))

async function main([folder, ...rest]) {
  const last = rest[0] === '--last' ? Number(rest[1]) : Infinity
  const only = rest[0] === '--last' ? [] : rest
  if (!folder) throw new Error('Which folder?')
  const names = (await readdir(folder)).filter((name) => name.endsWith('.jsonl'))
  const sessions = (await Promise.all(names.map(async (name) => ({ name: name.slice(0, -6), batches: batchesOf(await readFile(join(folder, name), 'utf8')) }))))
    .filter(({ batches }) => batches.length)
    .sort((a, b) => a.batches[0].notes[0][0] - b.batches[0].notes[0][0])

  const players = playersOf(sessions.map(({ batches }) => batches))
  if (rest[0] === '--left') return console.log(JSON.stringify({ total: LEVELS.length, left: Object.fromEntries(players.map(({ player, left }) => [player.id, left])) }))
  for (const { player, stars, left } of players) {
    console.log(`${player.name || 'Nameless'} (${player.id}): ${LEVELS.length - left.length} of ${LEVELS.length} done; left: ${left.join(', ') || 'none'}`)
    console.log(`  stars: ${LEVELS.filter((level) => stars[level.id]).map((level) => `${level.id} ${stars[level.id]}`).join(', ') || 'none'}`)
  }

  for (const { name, batches } of sessions.slice(-last)) {
    if (only.length && !only.includes(name)) continue
    const { kit, midi, learnt } = batches.at(-1).about
    console.log(`\n# Session ${name}, ${new Date(batches[0].notes[0][0]).toLocaleString('sv')}, kit: ${kit.join(', ') || `none (${midi})`}, pads learnt: ${JSON.stringify(learnt)}`)
    const gaps = batches.at(-1).part + 1 - batches.length
    if (gaps) console.log(`${gaps} part(s) missing`)
    for (const game of gamesOf(batches)) {
      console.log(`\n${new Date(game.from).toLocaleTimeString('sv')} ${game.player.name || 'Nameless'}, ${sumUp(game)}`)
      if (only.length && troubled(game)) console.log(detail(game))
    }
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await main(process.argv.slice(2))
